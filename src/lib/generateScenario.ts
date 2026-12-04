import https from 'node:https';
import { randomUUID } from 'node:crypto';
import { Scenario, scenarios } from './scenarios';

const short = (text: string, len = 80) =>
  text.length > len ? text.slice(0, len - 3).trimEnd() + '...' : text;

const archetype = (text: string): 'leads' | 'support' | 'reports' => {
  const t = text.toLowerCase();
  if (['отчет', 'отчёт', 'свод', 'таблиц', 'excel', 'цифр'].some((w) => t.includes(w))) return 'reports';
  if (['вопрос', 'поддерж', 'чат', 'консульт', 'клиент'].some((w) => t.includes(w))) return 'support';
  return 'leads';
};

export function buildScenarioFromText(text: string): Scenario {
  const base = scenarios[archetype(text) === 'reports' ? 2 : archetype(text) === 'support' ? 1 : 0];
  const snippet = short(text, 100);

  return {
    ...base,
    id: 'custom',
    title: 'Сценарий по вашему описанию',
    description: snippet,
    pipeline: base.pipeline.map((step, i) =>
      i === 0 ? { ...step, description: `Ваш процесс: ${snippet}` } : step
    ),
    logs: [
      { text: '📥 Входные данные: ваше описание процесса', kind: 'info' },
      { text: `🧾 «${snippet}»`, kind: 'info' },
      ...base.logs.slice(1)
    ],
    validation: [...base.validation, { label: 'Источник описания', value: 'Ваш текст' }],
    telegramIntro: '🧩 Сценарий собран по вашему описанию'
  };
}

const SCHEMA_PROMPT = [
  'Ты — архитектор автоматизаций. По описанию бизнес-процесса клиента составь сценарий автоматизации.',
  'Верни ТОЛЬКО JSON без markdown-обёрток со полями:',
  'title (строка), icon (один эмодзи), description (строка до 120 символов),',
  'pipeline: массив из 4 объектов {label, description, icon(эмодзи)} — шаги: триггер, AI-обработка, валидация, доставка,',
  'logs: массив из 7-8 объектов {text, kind}, kind один из info|error|ok, ровно одна error и минимум две ok,',
  'validation: массив из 3-4 объектов {label, value},',
  'validationNote (строка: почему здесь нужна проверка человеком),',
  'roiDefaults: {opsPerDay: число, minutesPerOp: число}, opsLabel (строка), minutesLabel (строка),',
  'telegramIntro (строка: одна строка с эмодзи для сообщения).',
  'ОБЯЗАТЕЛЬНО: каждый объект validation содержит непустой value с правдоподобными ВЫМЫШЛЕННЫМИ демо-данными, относящимися к процессу из описания (название компании, имя человека, телефон или email, суммы, периоды).',
  'ОБЯЗАТЕЛЬНО: каждый объект pipeline содержит непустой description, каждый log — непустой text.',
  'Логи и поля должны относиться к конкретному процессу из описания. Язык — русский.'
].join('\n');

const asStr = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

const demoPools: Record<'leads' | 'support' | 'reports', string[]> = {
  leads: ['ООО «Ромашка»', 'Иван Петров', '+7 (999) 123-45-67', 'Запрос КП для отдела продаж'],
  support: ['Вопрос: «Как поменять тариф?»', 'Оператор: Анна Смирнова', 'Источник: БЗ «Тарифы», п.4', 'Черновик подтверждён оператором'],
  reports: ['Период: вчера, 00:00–24:00', 'Операций: 1 248', 'Сумма: 1 842 000 ₽', 'Вывод: +8% к предыдущему дню']
};

function parseScenario(raw: string, text: string): Scenario {
  const clean = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(clean) as Record<string, unknown>;
  const base = scenarios[0];
  const pool = demoPools[archetype(text)];

  const rawPipeline = Array.isArray(parsed.pipeline) ? parsed.pipeline : [];
  const pipeline = rawPipeline.length === 4
    ? rawPipeline.map((e: Record<string, unknown>, i: number) => ({
        label: asStr(e?.label) || `Узел ${i + 1}`,
        description: asStr(e?.description) || asStr(e?.desc) || 'шаг сценария',
        icon: asStr(e?.icon) || '⚙️'
      }))
    : base.pipeline;

  const rawLogs = Array.isArray(parsed.logs) ? parsed.logs : [];
  let logs = rawLogs.length >= 5
    ? rawLogs.map((e: Record<string, unknown>) => ({
        text: asStr(e?.text) || asStr(e?.message) || 'шаг выполнен',
        kind: (['info', 'error', 'ok'].includes(asStr(e?.kind)) ? asStr(e?.kind) : 'info') as 'info' | 'error' | 'ok'
      }))
    : [...base.logs];
  if (!logs.some((l) => l.kind === 'error')) {
    logs = logs.map((l, i) => (i === Math.floor(logs.length / 2) ? { ...l, kind: 'error' as const } : l));
  }

  const rawValidation = Array.isArray(parsed.validation) ? parsed.validation : [];
  const validation = rawValidation.length >= 3
    ? rawValidation.map((e: Record<string, unknown>, i: number) => ({
        label: asStr(e?.label) || asStr(e?.name) || `Поле ${i + 1}`,
        value: asStr(e?.value) || asStr(e?.text) || asStr(e?.val) || pool[i % pool.length]
      }))
    : base.validation;

  const rawRoi = (parsed.roiDefaults ?? {}) as Record<string, unknown>;

  return {
    id: 'custom',
    title: asStr(parsed.title) || 'Сценарий по вашему описанию',
    icon: asStr(parsed.icon) || '🧩',
    description: asStr(parsed.description) || short(text, 100),
    pipeline,
    logs,
    validation,
    validationNote: asStr(parsed.validationNote) || base.validationNote,
    roiDefaults: {
      opsPerDay: Number(rawRoi.opsPerDay) > 0 ? Number(rawRoi.opsPerDay) : base.roiDefaults.opsPerDay,
      minutesPerOp: Number(rawRoi.minutesPerOp) > 0 ? Number(rawRoi.minutesPerOp) : base.roiDefaults.minutesPerOp
    },
    opsLabel: asStr(parsed.opsLabel) || base.opsLabel,
    minutesLabel: asStr(parsed.minutesLabel) || base.minutesLabel,
    telegramIntro: asStr(parsed.telegramIntro) || '🧩 Сценарий по вашему описанию'
  };
}

function sberPostInsecure(
  url: string,
  headers: Record<string, string>,
  body: string,
  timeoutMs: number
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        method: 'POST',
        headers: { ...headers, 'Content-Length': Buffer.byteLength(body) },
        rejectUnauthorized: false,
        timeout: timeoutMs
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          if ((res.statusCode ?? 500) >= 400) {
            reject(new Error(`Sber ответил ${res.statusCode}`));
            return;
          }
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e as Error);
          }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('Sber timeout')));
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function sberRequest(
  url: string,
  headers: Record<string, string>,
  body: string,
  timeoutMs: number
): Promise<unknown> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!res.ok) throw new Error(`Sber ответил ${res.status}`);
    return await res.json();
  } catch (e) {
    const code = String((e as { cause?: { code?: string } })?.cause?.code ?? '');
    const msg = String((e as Error).message ?? '');
    const tlsIssue = /CERT|TLS|SSL|UNABLE_TO_VERIFY|SELF_SIGNED|DEPTH_ZERO/i.test(code + msg);
    if (!tlsIssue) throw e;
    return sberPostInsecure(url, headers, body, timeoutMs);
  }
}

let gigaCache: { token: string; exp: number } | null = null;

async function gigaToken(authKey: string): Promise<string> {
  if (gigaCache && gigaCache.exp > Date.now() + 60_000) return gigaCache.token;
  const d = (await sberRequest(
    'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
    {
      Authorization: `Basic ${authKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
      RqUID: randomUUID()
    },
    'scope=GIGACHAT_API_PERS',
    15_000
  )) as { access_token?: string; expires_at?: number };
  if (!d.access_token) throw new Error('GigaChat OAuth не вернул access_token');
  gigaCache = { token: d.access_token, exp: d.expires_at || Date.now() + 25 * 60_000 };
  return gigaCache.token;
}

export async function generateWithGigaChat(text: string, authKey: string): Promise<Scenario> {
  const token = await gigaToken(authKey);
  const model = process.env.GIGACHAT_MODEL || 'GigaChat-2';
  const d = (await sberRequest(
    'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
    {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      RqUID: randomUUID()
    },
    JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SCHEMA_PROMPT },
        { role: 'user', content: text }
      ],
      temperature: 0.7
    }),
    25_000
  )) as { choices?: { message?: { content?: string } }[] };
  const raw = d?.choices?.[0]?.message?.content ?? '';
  return parseScenario(raw, text);
}
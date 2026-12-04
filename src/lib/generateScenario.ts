import https from 'node:https';
import { randomUUID } from 'node:crypto';
import { Scenario, scenarios } from './scenarios';

const short = (text: string, len = 80) =>
  text.length > len ? text.slice(0, len - 3).trimEnd() + '...' : text;

export function buildScenarioFromText(text: string): Scenario {
  const t = text.toLowerCase();
  const has = (...words: string[]) => words.some((w) => t.includes(w));

  let base: Scenario;
  if (has('отчет', 'отчёт', 'свод', 'таблиц', 'excel', 'цифр')) {
    base = scenarios[2];
  } else if (has('вопрос', 'поддерж', 'чат', 'консульт', 'клиент')) {
    base = scenarios[1];
  } else {
    base = scenarios[0];
  }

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
  'Логи и поля должны относиться к конкретному процессу из описания. Язык — русский.'
].join('\n');

function parseScenario(raw: string, text: string): Scenario {
  const clean = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(clean) as Partial<Scenario>;
  const base = scenarios[0];

  return {
    id: 'custom',
    title: typeof parsed.title === 'string' ? parsed.title : 'Сценарий по вашему описанию',
    icon: typeof parsed.icon === 'string' ? parsed.icon : '🧩',
    description: typeof parsed.description === 'string' ? parsed.description : short(text, 100),
    pipeline: Array.isArray(parsed.pipeline) && parsed.pipeline.length === 4
      ? (parsed.pipeline as Scenario['pipeline'])
      : base.pipeline,
    logs: Array.isArray(parsed.logs) && parsed.logs.length >= 5
      ? (parsed.logs as Scenario['logs'])
      : base.logs,
    validation: Array.isArray(parsed.validation) && parsed.validation.length >= 3
      ? (parsed.validation as Scenario['validation'])
      : base.validation,
    validationNote: typeof parsed.validationNote === 'string' ? parsed.validationNote : base.validationNote,
    roiDefaults: parsed.roiDefaults && typeof parsed.roiDefaults.opsPerDay === 'number'
      ? parsed.roiDefaults
      : base.roiDefaults,
    opsLabel: typeof parsed.opsLabel === 'string' ? parsed.opsLabel : base.opsLabel,
    minutesLabel: typeof parsed.minutesLabel === 'string' ? parsed.minutesLabel : base.minutesLabel,
    telegramIntro: typeof parsed.telegramIntro === 'string' ? parsed.telegramIntro : '🧩 Сценарий по вашему описанию'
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

export async function generateWithGemini(text: string, key: string): Promise<Scenario> {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${SCHEMA_PROMPT}\nОписание клиента: ${text}` }] }],
      generationConfig: { temperature: 0.7 }
    }),
    signal: AbortSignal.timeout(20_000)
  });
  if (!res.ok) throw new Error(`Gemini ответил ${res.status}`);
  const data = await res.json();
  const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  return parseScenario(raw, text);
}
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

export async function generateWithGemini(text: string, key: string): Promise<Scenario> {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

  const prompt = [
    'Ты — архитектор автоматизаций. По описанию бизнес-процесса клиента составь сценарий автоматизации.',
    'Верни ТОЛЬКО JSON без markdown-обёрток со полями:',
    'title (строка), icon (один эмодзи), description (строка до 120 символов),',
    'pipeline: массив из 4 объектов {label, description, icon(эмодзи)} — шаги: триггер, AI-обработка, валидация, доставка,',
    'logs: массив из 7-8 объектов {text, kind}, kind один из info|error|ok, ровно одна error и минимум две ok,',
    'validation: массив из 3-4 объектов {label, value},',
    'validationNote (строка: почему здесь нужна проверка человеком),',
    'roiDefaults: {opsPerDay: число, minutesPerOp: число}, opsLabel (строка), minutesLabel (строка),',
    'telegramIntro (строка: одна строка с эмодзи для сообщения).',
    'Логи и поля должны относиться к конкретному процессу из описания. Язык — русский.',
    `Описание клиента: ${text}`
  ].join('\n');

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 }
    }),
    signal: AbortSignal.timeout(20000)
  });

  if (!res.ok) throw new Error(`Gemini ответил ${res.status}`);
  const data = await res.json();
  const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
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
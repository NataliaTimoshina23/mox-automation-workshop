export type RunStatus = 'рассчитан' | 'доставлен';

export interface Run {
  id: string;
  createdAt: number;
  ts: string;
  scenarioId: string;
  title: string;
  source: 'preset' | 'gemini' | 'template';
  savings: number;
  status: RunStatus;
  note: string;
}

export const fmtTs = (n: number) =>
  new Date(n).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });

export const fmtMoney = (n: number) => `${Math.round(n).toLocaleString('ru-RU')} ₽`;

const now = Date.now();
const h = 3600_000;

export const seedRuns: Run[] = [
  {
    id: 'r-1041',
    createdAt: now - 5 * h,
    ts: fmtTs(now - 5 * h),
    scenarioId: 'leads',
    title: 'Лиды с сайта теряются',
    source: 'preset',
    savings: 55000,
    status: 'доставлен',
    note: 'Клиент попросил добавить дубль-чек по email перед записью в CRM.'
  },
  {
    id: 'r-1040',
    createdAt: now - 12 * h,
    ts: fmtTs(now - 12 * h),
    scenarioId: 'support',
    title: 'Однотипные вопросы в поддержке',
    source: 'preset',
    savings: 29333,
    status: 'доставлен',
    note: ''
  },
  {
    id: 'r-1039',
    createdAt: now - 26 * h,
    ts: fmtTs(now - 26 * h),
    scenarioId: 'reports',
    title: 'Отчёты собираются руками',
    source: 'preset',
    savings: 16500,
    status: 'рассчитан',
    note: 'Ждём от клиента ставку аналитика, пересчитаем после ответа.'
  },
  {
    id: 'r-1038',
    createdAt: now - 33 * h,
    ts: fmtTs(now - 33 * h),
    scenarioId: 'custom',
    title: 'Свожу таблицу продаж из трёх файлов',
    source: 'template',
    savings: 16500,
    status: 'доставлен',
    note: 'Схема собрана шаблонным генератором: ключ LLM не был подключён.'
  }
];

export const defaultSavings = (ops: number, minutes: number) => {
  const manual = (ops * minutes / 60) * 22;
  return Math.round(manual * 0.85 * 0.9 * 500);
};
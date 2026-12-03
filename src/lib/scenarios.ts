export interface PipelineStep {
  label: string;
  description: string;
  icon: string;
}

export interface SimLogLine {
  text: string;
  kind: 'info' | 'error' | 'ok';
}

export interface ValidationField {
  label: string;
  value: string;
  fixed?: string;
}

export interface Scenario {
  id: string;
  title: string;
  icon: string;
  description: string;
  pipeline: PipelineStep[];
  logs: SimLogLine[];
  validation: ValidationField[];
  validationNote: string;
  roiDefaults: { opsPerDay: number; minutesPerOp: number };
  opsLabel: string;
  minutesLabel: string;
  telegramIntro: string;
}

export const scenarios: Scenario[] = [
  {
    id: 'leads',
    title: 'Лиды с сайта теряются',
    icon: '📉',
    description: 'Менеджер не успевает обрабатывать заявки, клиенты уходят к конкурентам',
    pipeline: [
      { label: 'Триггер', description: 'Новая форма на сайте', icon: '🎯' },
      { label: 'AI-обработка', description: 'Извлекаем контакты, намерение и срочность', icon: '🤖' },
      { label: 'Валидация', description: 'Проверка формата телефона и дублей в CRM', icon: '✅' },
      { label: 'Доставка', description: 'Карточка лида в Telegram менеджеру', icon: '📱' }
    ],
    logs: [
      { text: '📥 Получена заявка: форма «Запрос КП»', kind: 'info' },
      { text: '🧾 Сырые данные: имя, телефон, поле комментария', kind: 'info' },
      { text: '🤖 AI извлекает сущности...', kind: 'info' },
      { text: '❌ Сбой: CRM не ответила за 5 секунд (timeout)', kind: 'error' },
      { text: '🔄 Retry 1 с задержкой 2 секунды...', kind: 'info' },
      { text: '✅ CRM ответила, создаём карточку', kind: 'ok' },
      { text: '📊 Классификация AI: срочность высокая, тема — автоматизация', kind: 'info' },
      { text: '✨ Карточка #A-1042 создана, менеджер уведомлён', kind: 'ok' }
    ],
    validation: [
      { label: 'Имя', value: 'Иван Петров', fixed: 'Иван Петров (подтверждено по CRM)' },
      { label: 'Телефон', value: '+7-999-123-45-67', fixed: '+7 (999) 123-45-67' },
      { label: 'Срочность', value: 'Высокая', fixed: 'Критическая — подтверждена оператором' },
      { label: 'Комментарий', value: 'Запрос КП для отдела продаж', fixed: 'Запрос КП для отдела продаж, до 10 мест' }
    ],
    validationNote: 'AI может ошибиться в распознавании телефона или занизить срочность — поэтому перед записью в CRM стоит шаг подтверждения человеком.',
    roiDefaults: { opsPerDay: 20, minutesPerOp: 15 },
    opsLabel: 'Заявок в день',
    minutesLabel: 'Минут на заявку',
    telegramIntro: '🎯 Лид обработан (сценарий «Лиды с сайта теряются»)'
  },
  {
    id: 'support',
    title: 'Однотипные вопросы в поддержке',
    icon: '💬',
    description: 'Команда тратит часы на ответы на одни и те же вопросы',
    pipeline: [
      { label: 'Триггер', description: 'Новый вопрос в чате поддержки', icon: '💬' },
      { label: 'AI-обработка', description: 'Ищем статью в базе знаний и собираем черновик ответа', icon: '🤖' },
      { label: 'Валидация', description: 'Сверяем черновик с фактами: защита от галлюцинаций', icon: '✅' },
      { label: 'Доставка', description: 'Черновик оператору в Telegram — отправка в один клик', icon: '📱' }
    ],
    logs: [
      { text: '💬 Новый вопрос: «Как поменять тариф?»', kind: 'info' },
      { text: '🔍 Поиск по базе знаний: найдено 3 релевантные статьи', kind: 'info' },
      { text: '🤖 AI собирает черновик ответа...', kind: 'info' },
      { text: '❌ Стоп-проверка: черновик ссылается на несуществующий пункт — галлюцинация', kind: 'error' },
      { text: '🔄 Пересборка: промпт с жёстким требованием цитировать источники...', kind: 'info' },
      { text: '✅ Новый черновик: 2 цитаты из статей базы знаний', kind: 'ok' },
      { text: '📩 Оператор получил черновик и отправил его одним кликом', kind: 'ok' }
    ],
    validation: [
      { label: 'Вопрос', value: 'Как поменять тариф?', fixed: 'Как поменять тариф? (уточнено: с годового на месячный)' },
      { label: 'Источники', value: 'База знаний: «Тарифы», «Смена плана»', fixed: 'БЗ: «Тарифы» п.4, «Смена плана» п.2' },
      { label: 'Статус черновика', value: 'Подтверждён оператором', fixed: 'Подтверждён оператором, правок нет' }
    ],
    validationNote: 'Главный риск в поддержке — галлюцинации AI. Черновик не уходит клиенту, пока проверка не найдёт реальные источники в базе знаний.',
    roiDefaults: { opsPerDay: 40, minutesPerOp: 4 },
    opsLabel: 'Вопросов в день',
    minutesLabel: 'Минут на ответ',
    telegramIntro: '💬 Вопрос обработан (сценарий «Поддержка»)'
  },
  {
    id: 'reports',
    title: 'Отчёты собираются руками',
    icon: '📊',
    description: 'Каждый день сотрудники вручную сводят данные из разных систем',
    pipeline: [
      { label: 'Триггер', description: 'Ежедневно в 9:00 по расписанию', icon: '⏰' },
      { label: 'AI-обработка', description: 'Собираем данные из CRM и таблиц, сводим показатели', icon: '🤖' },
      { label: 'Валидация', description: 'Сверка контрольных сумм с предыдущим днём', icon: '✅' },
      { label: 'Доставка', description: 'Отчёт с выводами в чат руководства', icon: '📱' }
    ],
    logs: [
      { text: '⏰ Сработал триггер: 09:00, ежедневная сводка', kind: 'info' },
      { text: '🔍 Запрос к CRM API: 1 248 операций за сутки', kind: 'info' },
      { text: '🔍 Запрос к таблицам: расходы на рекламу', kind: 'info' },
      { text: '❌ Расхождение данных: суммы CRM и таблиц отличаются на 12%', kind: 'error' },
      { text: '🔄 Retry: запрашиваем неподтверждённые операции...', kind: 'info' },
      { text: '✅ Расхождение объяснено: 3 возврата прошли ночью', kind: 'ok' },
      { text: '🧮 Контрольные суммы сошлись, отчёт собран', kind: 'ok' },
      { text: '✍️ AI пишет выводы: +8% к предыдущему дню, канал X — антилидер', kind: 'info' }
    ],
    validation: [
      { label: 'Период', value: 'вчера, 00:00–24:00', fixed: 'вчера, 00:00–24:00 (с учётом ночных возвратов)' },
      { label: 'Операций', value: '1 248', fixed: '1 251 (с ночными возвратами)' },
      { label: 'Сумма', value: '1 842 000 ₽', fixed: '1 842 000 ₽ — контрольная сумма сошлась' },
      { label: 'Вывод AI', value: '+8% к предыдущему дню', fixed: '+8% к предыдущему дню, проверено вручную' }
    ],
    validationNote: 'В отчётах цена ошибки максимальна: одна несведённая таблица дискредитирует весь отчёт. Поэтому контрольные суммы сверяются до отправки.',
    roiDefaults: { opsPerDay: 1, minutesPerOp: 90 },
    opsLabel: 'Отчётов в день',
    minutesLabel: 'Минут на ручную сборку',
    telegramIntro: '📊 Отчёт собран (сценарий «Отчёты»)'
  }
];

export const fallbackScenario = scenarios[0];
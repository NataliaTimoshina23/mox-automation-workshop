'use client';

import { useState } from 'react';

interface Msg {
  role: 'bot' | 'user';
  text: string;
}

const templates: { keys: string[]; answer: string }[] = [
  {
    keys: ['что это', 'зачем', 'о чём', 'purpose'],
    answer:
      'Это демо-цех: за пять шагов вы получаете персональную схему автоматизации под свою боль — пайплайн, симуляцию со сбоем и retry, проверку вывода AI и расчёт выгоды в рублях. В конце — живая доставка в Telegram.'
  },
  {
    keys: ['кто ты', 'автор', 'кто сделал', 'нанять', 'связаться', 'контакт'],
    answer:
      'Автор — Наталья Тимошина, AI-first developer. Человек ставил задачи и проверял каждую правку, AI генерировал код. Процесс, время и инциденты — в разделе AI Workflow; связаться: FaustoffNatalia@yandex.ru.'
  },
  {
    keys: ['стек', 'технолог', 'фреймворк'],
    answer:
      'Next.js 16 (App Router, TypeScript), Tailwind 4, Manrope + JetBrains Mono, серверные Route Handlers, Telegram Bot API, GigaChat с шаблонным fallback, Vercel. Подробности и причины выбора — в разделе «Стек».'
  },
  {
    keys: ['ai', 'нейросет', 'модель', 'генерац'],
    answer:
      'Персональные схемы собирает GigaChat на сервере со строгой JSON-схемой и нормализацией ответа. Без ключа работает шаблонный генератор, и приложение честно показывает источник схемы баннером.'
  },
  {
    keys: ['безопасн', 'секрет', 'ключ', 'токен'],
    answer:
      'Секреты живут только в .env.local и Vercel Environment Variables: клиент их не видит и не обращается к внешним API напрямую. Исключение секретов из репозитория проверено через git check-ignore.'
  },
  {
    keys: ['телеграм', 'бот', 'сообщен', 'достав'],
    answer:
      'Доставка идёт через серверный роут /api/send: браузер общается только с Vercel, а Vercel — с Telegram, поэтому пользователям не нужен VPN. Кнопка «Хочу такое сообщение себе» отправляет демо в ваш чат после /start боту.'
  },
  {
    keys: ['срок', 'время', 'сколько делал', 'этап'],
    answer:
      'Пять этапов за 02–05.12.2026, суммарно около 15 часов: инфраструктура, сценарий, персонализация, юзабилити и дизайн, GigaChat-интеграция и приёмка. Хронология с временем по этапам — в AI Workflow.'
  },
  {
    keys: ['ошибк', 'баг', 'инцидент', 'сломал'],
    answer:
      'Инциденты зафиксированы в worklog/mistakes.md: hydration из-за переводчика браузера, блокировка Telegram API без VPN, дубли логов в StrictMode, продукт-ревью и правки UX, TLS и RqUID у GigaChat, пустые значения в ответе модели.'
  },
  {
    keys: ['цена', 'стоим', 'стоит', 'выгод', 'эконом'],
    answer:
      'Расчёт выгоды открыт на шаге 5: операции × минуты × рабочие дни × ставка, минус доля автоматизации и накладные на проверку человеком. Все параметры живые, расчёт скачивается файлом .md.'
  },
  {
    keys: ['журнал', 'запуск', 'смен'],
    answer:
      'Журнал смены внизу главной страницы фиксирует запуски: поиск, фильтры по сценариям, сортировка, заметки в drawer, удаление с undo. Ваш запуск появится там автоматически.'
  },
  {
    keys: ['демо-данные', 'иван', 'петров', 'вымышлен'],
    answer:
      'Все персоналии и суммы в сценариях — вымышленные демо-данные: мы показываем механику обработки и проверки, а не реальных клиентов. Для свободного текста GigaChat придумывает правдоподобные демо-значения под ваш процесс.'
  }
];

const samples = ['что это?', 'какой стек?', 'как доставляется в telegram?', 'кто автор?'];

function answerFor(q: string): string {
  const t = q.toLowerCase();
  const hit = templates.find((tpl) => tpl.keys.some((k) => t.includes(k)));
  return (
    hit?.answer ??
    'Не нашла ответ по ключевым словам. Спросите про: что это, автор, стек, AI, безопасность, telegram, сроки, ошибки, выгода, журнал, демо-данные.'
  );
}

export default function Consultant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'bot', text: 'Привет! Я шаблонный консультант цеха: отвечаю по заготовленным темам без внешней LLM. Спрашивайте.' }
  ]);
  const [draft, setDraft] = useState('');

  const ask = (q: string) => {
    const question = q.trim();
    if (!question) return;
    setMessages((prev) => [...prev, { role: 'user', text: question }]);
    setDraft('');
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: 'bot', text: answerFor(question) }]);
    }, 350);
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-4 right-4 z-40 btn btn-primary !rounded-full !p-0 w-12 h-12 sm:w-auto sm:h-auto sm:!px-4 sm:!py-3 flex items-center justify-center shadow-[0_10px_30px_rgba(255,122,24,0.4)]"
        aria-label="Открыть консультанта"
      >
        <span className="sm:hidden text-lg leading-none">💬</span>
        <span className="hidden sm:inline whitespace-nowrap">💬 спросить цех</span>
      </button>

      {open && (
        <div className="fixed bottom-20 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm card p-4 stage-in flex flex-col gap-3 max-h-[65vh]">
          <div className="flex items-center justify-between">
            <span className="kicker">консультант · шаблоны, без LLM</span>
            <button className="btn btn-ghost !px-2 !py-1 text-xs" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="overflow-y-auto space-y-2 pr-1">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`text-sm rounded-xl p-3 ${
                  m.role === 'bot'
                    ? 'bg-[rgba(34,211,238,0.08)] border border-flow/30 text-sand'
                    : 'bg-[rgba(255,176,32,0.1)] border border-spark/40 text-sand ml-6'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {samples.map((s, i) => (
              <button key={i} className="chip hover:chip-on" onClick={() => ask(s)}>
                {s}
              </button>
            ))}
          </div>

          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <input
              className="input"
              placeholder="ваш вопрос..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="btn btn-primary !px-3">→</button>
          </form>
        </div>
      )}
    </>
  );
}
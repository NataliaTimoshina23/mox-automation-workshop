import Link from 'next/link';

const stages = [
  {
    date: '02.12.2026',
    hours: '~3 ч',
    title: 'Каркас и инфраструктура',
    points: [
      'Приватный репозиторий GitHub, структура worklog/ для фиксации процесса.',
      'Next.js 16: TypeScript, Tailwind, App Router; автодеплой на Vercel по push.',
      'Telegram-бот через BotFather, проверка getMe/getUpdates/sendMessage из PowerShell.',
      'Секреты в .env.local, проверено git check-ignore.'
    ],
    prompt:
      'Собрать инфраструктуру MVP: приватный репозиторий GitHub с AI_WORKLOG.md и папкой worklog/, каркас Next.js, деплой заглушки на Vercel с публичной ссылкой, создание Telegram-бота и верификация доставки сообщений через Bot API. Стек: Windows, PowerShell, без Docker.'
  },
  {
    date: '03.12.2026',
    hours: '~4 ч',
    title: 'Сценарий и экраны',
    points: [
      'Пять состояний: боль → пайплайн → симуляция со сбоем → проверка вывода → выгода.',
      'Серверный роут /api/send: таймаут 10 с, читаемые ошибки Telegram вместо молчаливого 500.',
      'Диагностика: локально Telegram недоступен без VPN, на Vercel запрос идёт с сервера вне блокировок.'
    ],
    prompt:
      'Спроектировать одностраничный сценарий из пяти состояний с серверной доставкой в Telegram. Все обращения к внешним API только с сервера, секреты не попадают клиенту. Показать обработку сбоя и retry как часть продукта.'
  },
  {
    date: '04.12.2026',
    hours: '~3 ч',
    title: 'Персонализация и прозрачный расчёт',
    points: [
      'Продукт-ревью владельцем: пресеты не меняли контент, поле текста не влияло ни на что, ROI был непрозрачным.',
      'Контент вынесен в src/lib/scenarios.ts: у каждого сценария свои логи, поля проверки и дефолты.',
      'Шаблонный генератор по ключевым словам + опциональный Gemini на сервере с честным fallback-баннером.',
      'ROI: открытая формула, редактируемая ставка, доля автоматизации и накладные на проверку.'
    ],
    prompt:
      'Переделать приложение так, чтобы выбор пользователя менял содержание: отдельные сценарии с собственными логами и полями проверки; персональная схема по свободному тексту через серверную генерацию с graceful fallback без ключа LLM; прозрачная формула ROI с живыми параметрами.'
  },
  {
    date: '04.12.2026',
    hours: '~2 ч',
    title: 'Юзабилити и дизайн-проход',
    points: [
      'Самопроверка как пользователь: не было навигации назад и объяснения назначения — добавлены степпер, «Назад», «Начать заново», вводный блок.',
      'Противоречие кнопки подтверждения при отмеченных ошибках: отметки теперь запускают реальную перегенерацию с диффом значений.',
      'Бренд-тема: тёмный цех, амбер-искра, mesh-градиенты, зерно, blueprint-сетка, кастомный скроллбар, терминальная рамка, горизонтальный пайплайн с потоком.',
      'Журнал смены: seeded-записи, поиск, фильтры, сортировка, drawer с редактируемой заметкой, удаление с undo.'
    ],
    prompt:
      'Провести юзабилити-проход: навигация между шагами, объяснение ценности на первом экране, устранить противоречие подтверждения при отмеченных ошибках через реальную перегенерацию; затем дизайн-проход с собственной палитрой и арт-дирекшеном industrial-terminal.'
  }
];

const mistakes = [
  {
    title: 'Hydration mismatch из-за переводчика браузера',
    text: 'Теги ya-tr-span и подменённый lang в диффе SSR/клиент: автоперевод Яндекс Браузера мутировал DOM до гидратации. Отключён автоперевод для localhost; финальный HTML отдаётся с lang="ru".'
  },
  {
    title: 'Telegram API недоступен из PowerShell без VPN',
    text: 'Invoke-RestMethod: «Невозможно соединиться с удалённым сервером». Диагностика по доступности ya.ru и браузеру. Локальные тесты с VPN; приёмка на Vercel, где запрос идёт с сервера вне блокировок.'
  },
  {
    title: 'Токен бота попал в историю чата с AI',
    text: 'Токен вставлен в переписку для скорости. Отозван через /revoke у BotFather, выпущен новый; новый живёт только в .env.local и Vercel Environment Variables.'
  },
  {
    title: 'Дублирование строк лога в dev-режиме',
    text: 'Симуляция запускалась через инициализатор useState, который StrictMode вызывает дважды. Перенесено в useEffect с флагом cancelled и сбросом состояния.'
  },
  {
    title: 'Пресеты не меняли содержание',
    text: 'Продукт-ревью: все три карточки вели к одинаковым экранам. Контент вынесен в модель сценариев, выбор меняет логи, поля проверки и дефолты расчёта.'
  },
  {
    title: 'Кнопка подтверждения противоречила отметкам',
    text: 'При отмеченных ошибках единственной кнопкой была «Данные корректны». Теперь отметки запускают перегенерацию с диффом, подтверждение блокируется до снятия отметок.'
  }
];

export default function WorkflowPage() {
  return (
    <main className="container mx-auto px-4 py-10 max-w-5xl space-y-10">
      <section className="space-y-3 reveal">
        <div className="kicker">обязательный раздел тестового</div>
        <h1 className="display text-3xl sm:text-5xl text-sand">
          AI <span className="glow-text">Workflow</span>
        </h1>
        <p className="text-cool max-w-3xl">
          Реальный процесс работы: человек — продукт-оунер и архитектор, AI — исполнительный
          разработчик по спецификациям. Каждое решение проверено вручную на десктопе и мобильном,
          каждый инцидент зафиксирован. Полный дневник — AI_WORKLOG.md в репозитории.
        </p>
        <div className="flex flex-wrap gap-2">
          <span className="chip">роли: человек + AI-ассистент</span>
          <span className="chip">статистики токенов нет — фиксируем время</span>
          <span className="chip">инструменты: VS Code, PowerShell, Git, Vercel, BotFather</span>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card p-5 reveal">
          <div className="kicker mb-2">человек</div>
          <p className="text-sm text-cool">
            Концепция и продуктовые решения, постановки задач в виде спецификаций, ревью кода,
            ручное тестирование сценариев и вёрстки, деплой, ротация секретов, юзабилити-проходы.
          </p>
        </div>
        <div className="card p-5 reveal" style={{ animationDelay: '90ms' }}>
          <div className="kicker mb-2">AI</div>
          <p className="text-sm text-cool">
            Генерация кода и CLI-команд под стек Windows/PowerShell без Docker, архитектурные
            варианты, тексты разделов. Сырой вывод не принимается: каждая правка проверяется
            запуском и просмотром.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="kicker">хронология этапов</div>
        {stages.map((s, i) => (
          <article key={i} className="card p-5 reveal" style={{ animationDelay: `${i * 70}ms` }}>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="chip chip-on">{s.date}</span>
              <span className="chip">{s.hours}</span>
              <h2 className="display text-lg text-sand">{s.title}</h2>
            </div>
            <ul className="space-y-1.5 text-sm text-cool list-disc pl-5 mb-3">
              {s.points.map((p, j) => (
                <li key={j}>{p}</li>
              ))}
            </ul>
            <div className="rounded-xl border border-line bg-[rgba(7,11,20,0.6)] p-3">
              <div className="font-mono text-xs text-flow mb-1">ключевая постановка задачи AI</div>
              <p className="font-mono text-xs text-cool whitespace-pre-wrap">{s.prompt}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <div className="kicker">ошибки и инциденты · что исправлено вручную</div>
        <div className="grid gap-4 md:grid-cols-2">
          {mistakes.map((m, i) => (
            <div key={i} className="card p-5 border-bad/40 reveal" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="display text-sand mb-1">⚠ {m.title}</div>
              <p className="text-sm text-cool">{m.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5 space-y-2">
        <div className="kicker">проверка и развитие</div>
        <p className="text-sm text-cool">
          Проверка: запуск dev-сервера и просмотр консоли, прохождение сценария целиком на ПК и
          телефоне, тесты API из PowerShell, проверка git check-ignore для секретов, приёмка на
          боевой ссылке без VPN. Дальше: pre-commit поиск секретов, .env.example, e2e-прогон
          сценариев, подключение Gemini-ключа для персональной генерации.
        </p>
        <Link href="/" className="btn btn-primary inline-flex mt-2">← Вернуться в цех</Link>
      </section>
    </main>
  );
}
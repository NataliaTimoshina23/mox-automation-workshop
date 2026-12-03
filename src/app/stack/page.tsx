import Link from 'next/link';

const layers = [
  {
    hue: '#ffb020',
    icon: '🖥️',
    title: 'Frontend',
    items: ['Next.js 16 · App Router · Turbopack', 'TypeScript', 'Tailwind CSS 4', 'Manrope + JetBrains Mono (next/font, кириллица)'],
    why: 'Один URL и состояния вместо роутинга сценария: проще тестировать на мобилке и демонстрировать. Шрифты с кириллицей — продукт русскоязычный.'
  },
  {
    hue: '#22d3ee',
    icon: '🧠',
    title: 'Backend',
    items: ['Route Handlers /api/send и /api/generate', 'Секреты только в process.env на сервере', 'Таймауты и читаемые ошибки внешних API', 'Graceful fallback: шаблонный генератор без ключа LLM'],
    why: 'Клиент не знает о Telegram и не держит ключей: требование «секреты не в клиентском коде» закрыто архитектурно, а не дисциплиной.'
  },
  {
    hue: '#e879f9',
    icon: '🔌',
    title: 'Интеграции',
    items: ['Telegram Bot API (sendMessage, getMe, getUpdates)', 'Gemini API — опционально, серверный вызов', 'BotFather для регистрации и ротации токена'],
    why: 'Живая доставка сообщения — доказательство рабочей интеграции. Запрос идёт с сервера Vercel, поэтому региональные блокировки не влияют на пользователей.'
  },
  {
    hue: '#34d399',
    icon: '🚀',
    title: 'Инфраструктура',
    items: ['Vercel: автодеплой по push в main', 'Environment Variables для секретов', 'GitHub: приватный репозиторий до сдачи', 'git check-ignore для .env.local'],
    why: 'Публичная ссылка с первого дня и короткий цикл итерации: каждый коммит сразу проверяем на боевом окружении.'
  },
  {
    hue: '#8b5cf6',
    icon: '🛠️',
    title: 'Среда разработки',
    items: ['Windows + PowerShell, без Docker', 'VS Code', 'Git CLI', 'AI-ассистент в диалоговом режиме'],
    why: 'Стек повторяет реальную рабочую среду автора: команды и инструкции проверены именно в ней, а не в идеальном Linux-вакууме.'
  },
  {
    hue: '#fb4d5c',
    icon: '🧾',
    title: 'Процесс и документация',
    items: ['AI_WORKLOG.md в репозитории', 'worklog/: скриншоты, промпты, журнал инцидентов', 'Разделы AI Workflow и Стек внутри приложения'],
    why: 'Процесс — оцениваемый артефакт: дневник ведётся по этапам с временем и инцидентами, а не пишется задним числом.'
  }
];

export default function StackPage() {
  return (
    <main className="container mx-auto px-4 py-10 max-w-5xl space-y-10">
      <section className="space-y-3 reveal">
        <div className="kicker">обязательный раздел тестового</div>
        <h1 className="display text-3xl sm:text-5xl text-sand">
          Стек и <span className="glow-text">почему он</span>
        </h1>
        <p className="text-cool max-w-3xl">
          Каждый выбор объяснён задачей: рабочая интеграция, безопасность секретов, короткий цикл
          проверки и честная деградация при недоступности внешних сервисов.
        </p>
      </section>

      <section className="card p-5">
        <div className="kicker mb-3">архитектура запросов</div>
        <svg viewBox="0 0 640 150" className="w-full" role="img" aria-label="Схема архитектуры">
          <rect x="10" y="50" width="120" height="50" rx="10" fill="#16233a" stroke="#24344d" />
          <text x="70" y="80" textAnchor="middle" fill="#f3e9d8" fontSize="13">браузер</text>
          <line x1="130" y1="75" x2="200" y2="75" stroke="#22d3ee" strokeWidth="2" className="flow-line" />
          <rect x="200" y="20" width="150" height="45" rx="10" fill="#16233a" stroke="#22d3ee" />
          <text x="275" y="47" textAnchor="middle" fill="#22d3ee" fontSize="12">/api/generate</text>
          <rect x="200" y="85" width="150" height="45" rx="10" fill="#16233a" stroke="#ffb020" />
          <text x="275" y="112" textAnchor="middle" fill="#ffb020" fontSize="12">/api/send</text>
          <line x1="130" y1="75" x2="200" y2="42" stroke="#22d3ee" strokeWidth="1.5" opacity="0.6" />
          <line x1="130" y1="75" x2="200" y2="107" stroke="#ffb020" strokeWidth="1.5" opacity="0.6" />
          <line x1="350" y1="42" x2="430" y2="42" stroke="#e879f9" strokeWidth="2" className="flow-line" />
          <line x1="350" y1="107" x2="430" y2="107" stroke="#34d399" strokeWidth="2" className="flow-line" />
          <rect x="430" y="20" width="190" height="45" rx="10" fill="#16233a" stroke="#e879f9" />
          <text x="525" y="47" textAnchor="middle" fill="#e879f9" fontSize="12">Gemini / шаблонный fallback</text>
          <rect x="430" y="85" width="190" height="45" rx="10" fill="#16233a" stroke="#34d399" />
          <text x="525" y="112" textAnchor="middle" fill="#34d399" fontSize="12">Telegram Bot API</text>
        </svg>
        <p className="font-mono text-xs text-cool mt-2">
          секреты живут только в серверных роутах · клиент получает лишь результат
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {layers.map((l, i) => (
          <div key={i} className="card card-hover p-5 reveal" style={{ animationDelay: `${i * 70}ms` }}>
            <div className="flex items-center gap-3 mb-3">
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                style={{ background: `${l.hue}1a`, border: `1px solid ${l.hue}66` }}
              >
                {l.icon}
              </span>
              <h2 className="display text-lg text-sand">{l.title}</h2>
            </div>
            <ul className="font-mono text-xs text-cool space-y-1 mb-3">
              {l.items.map((it, j) => (
                <li key={j}>· {it}</li>
              ))}
            </ul>
            <p className="text-sm text-cool">
              <span style={{ color: l.hue }}>почему: </span>
              {l.why}
            </p>
          </div>
        ))}
      </section>

      <section className="card p-5 border-ok/40 space-y-2">
        <div className="kicker">безопасность</div>
        <p className="text-sm text-cool">
          Токен бота и ключ LLM существуют только в .env.local локально и в Vercel Environment
          Variables в бою. Файл исключён из git (git check-ignore), засвеченный токен отозван через
          BotFather и заменён. Клиентский код не содержит секретов и не обращается к внешним API
          напрямую.
        </p>
        <Link href="/" className="btn btn-primary inline-flex mt-2">← Вернуться в цех</Link>
      </section>
    </main>
  );
}
'use client';

import { useState } from 'react';
import { Scenario } from '@/lib/scenarios';
import { fmtMoney } from '@/lib/journal';

interface ROICalculatorProps {
  scenario: Scenario;
  runId: string | null;
  onDelivered: (runId: string, savings: number) => void;
}

type SendStatus = 'idle' | 'sending' | 'ok' | 'error';
type ClaimState = 'idle' | 'busy' | 'ok' | 'err';

const BOT_USERNAME = '@mox_workshop_demo_bot';

const Stepper = ({
  value,
  onChange,
  min,
  max,
  step
}: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
}) => (
  <div className="flex items-center gap-2">
    <button className="btn btn-ghost !px-3 !py-1" onClick={() => onChange(Math.max(min, value - step))}>
      −
    </button>
    <input
      type="number"
      className="input text-center"
      value={value}
      min={min}
      max={max}
      onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
    />
    <button className="btn btn-ghost !px-3 !py-1" onClick={() => onChange(Math.min(max, value + step))}>
      +
    </button>
  </div>
);

export default function ROICalculator({ scenario, runId, onDelivered }: ROICalculatorProps) {
  const [ops, setOps] = useState(scenario.roiDefaults.opsPerDay);
  const [minutes, setMinutes] = useState(scenario.roiDefaults.minutesPerOp);
  const [rate, setRate] = useState(500);
  const [workdays, setWorkdays] = useState(22);
  const [coverage, setCoverage] = useState(85);
  const [overhead, setOverhead] = useState(10);
  const [horizon, setHorizon] = useState(6);
  const [nights, setNights] = useState(false);
  const [status, setStatus] = useState<SendStatus>('idle');
  const [statusText, setStatusText] = useState('');
  const [claim, setClaim] = useState<ClaimState>('idle');
  const [claimMsg, setClaimMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedBot, setCopiedBot] = useState(false);

  const effOps = ops * (nights ? 1.15 : 1);
  const manualH = (effOps * minutes / 60) * workdays;
  const autoH = manualH * (1 - coverage / 100);
  const verifyH = manualH * (coverage / 100) * (overhead / 100);
  const savedH = manualH - autoH - verifyH;
  const savings = Math.round(savedH * rate);
  const cumulative = savings * horizon;

  const messageText = [
    scenario.telegramIntro,
    '',
    `Процесс: ${scenario.description}`,
    `Схема: ${scenario.pipeline.map((p) => p.label).join(' → ')}`,
    '',
    `📊 Экономия: ${fmtMoney(savings)}/мес · за ${horizon} мес: ${fmtMoney(cumulative)}`,
    `Формула: ${effOps.toFixed(0)} опер. × ${minutes} мин × ${workdays} дн. × ${coverage}% × (1−${overhead}%) × ${rate} ₽/ч`
  ].join('\n');

  const reset = () => {
    setOps(scenario.roiDefaults.opsPerDay);
    setMinutes(scenario.roiDefaults.minutesPerOp);
    setRate(500);
    setWorkdays(22);
    setCoverage(85);
    setOverhead(10);
    setHorizon(6);
    setNights(false);
  };

  const randomize = () => {
    const r = (a: number, b: number) => Math.round(a + Math.random() * (b - a));
    setOps(r(5, 80));
    setMinutes(r(3, 60));
    setRate(r(6, 24) * 50);
    setCoverage(r(60, 95));
    setOverhead(r(5, 20));
  };

  const exportCalc = async () => {
    const md = [
      `# Расчёт автоматизации — ${scenario.title}`,
      '',
      `Процесс: ${scenario.description}`,
      `Схема: ${scenario.pipeline.map((p) => p.label).join(' → ')}`,
      '',
      `- Операций в день: ${ops}${nights ? ' (+15% ночные)' : ''}`,
      `- Минут на операцию: ${minutes}`,
      `- Ставка: ${rate} ₽/час`,
      `- Рабочих дней в месяце: ${workdays}`,
      `- Доля автоматизации: ${coverage}%`,
      `- Накладные на проверку человеком: ${overhead}%`,
      '',
      `Часы руками: ${manualH.toFixed(1)} ч/мес`,
      `Часы автоматизации: ${autoH.toFixed(1)} ч/мес`,
      `Часы проверки: ${verifyH.toFixed(1)} ч/мес`,
      `Экономия: ${fmtMoney(savings)}/мес`,
      `За ${horizon} мес: ${fmtMoney(cumulative)}`
    ].join('\n');
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const blob = new Blob([md], { type: 'text/markdown' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'raschet-avtomatizacii.md';
      a.click();
      URL.revokeObjectURL(a.href);
    }
  };

  const copyBot = async () => {
    try {
      await navigator.clipboard.writeText(BOT_USERNAME);
      setCopiedBot(true);
      setTimeout(() => setCopiedBot(false), 2500);
    } catch {
      setCopiedBot(false);
    }
  };

  const send = async () => {
    setStatus('sending');
    setStatusText('Отправляем...');
    try {
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: messageText })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setStatus('ok');
        setStatusText('✅ Сообщение доставлено в Telegram автора — демо-бот на связи!');
        if (runId) onDelivered(runId, savings);
      } else {
        setStatus('error');
        setStatusText(`❌ ${data.error ?? `Ошибка ${response.status}`}`);
      }
    } catch {
      setStatus('error');
      setStatusText('❌ Сеть недоступна');
    }
  };

  const claimToMe = async () => {
    setClaim('busy');
    setClaimMsg('Ищем ваш /start...');
    try {
      const c = await fetch('/api/claim');
      const cd = await c.json().catch(() => ({}));
      if (!c.ok) throw new Error(cd.error ?? 'не нашли /start');
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: messageText, chatId: cd.chatId })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? `Ошибка ${response.status}`);
      setClaim('ok');
      setClaimMsg('✅ Демо-сообщение у вас в Telegram — проверьте чат с ботом!');
      if (runId) onDelivered(runId, savings);
    } catch (e) {
      setClaim('err');
      setClaimMsg(`❌ ${(e as Error).message}`);
    }
  };

  const maxH = Math.max(manualH, 1);
  const bar = (v: number) => (v / maxH) * 120;

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="kicker">шаг 5 · язык денег</div>
        <h2 className="display text-2xl sm:text-3xl text-sand">Выгода автоматизации</h2>
        <p className="text-cool">Все параметры живые: двигайте — расчёт и график меняются сразу</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[340px_1fr] items-start">
        <div className="card p-5 space-y-4 lg:sticky lg:top-20">
          <div className="kicker">пульт расчёта</div>

          <div>
            <label className="block text-sm font-semibold text-sand mb-1">
              {scenario.opsLabel}: {ops}
            </label>
            <input type="range" min={1} max={200} value={ops} onChange={(e) => setOps(Number(e.target.value))} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-sand mb-1">
              {scenario.minutesLabel}: {minutes}
            </label>
            <input type="range" min={1} max={180} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-sand mb-1">Ставка сотрудника, ₽/час</label>
            <Stepper value={rate} onChange={setRate} min={0} max={5000} step={50} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-sand mb-1">Рабочих дней в месяце</label>
            <Stepper value={workdays} onChange={setWorkdays} min={15} max={31} step={1} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-sand mb-1">
              Доля, которую закрывает автоматизация: {coverage}%
            </label>
            <input type="range" min={10} max={100} value={coverage} onChange={(e) => setCoverage(Number(e.target.value))} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-sand mb-1">
              Накладные на проверку человеком: {overhead}%
            </label>
            <input type="range" min={0} max={30} value={overhead} onChange={(e) => setOverhead(Number(e.target.value))} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-sand mb-1">Горизонт расчёта</label>
            <select className="select" value={horizon} onChange={(e) => setHorizon(Number(e.target.value))}>
              <option value={1}>1 месяц</option>
              <option value={3}>3 месяца</option>
              <option value={6}>6 месяцев</option>
              <option value={12}>12 месяцев</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm text-cool cursor-pointer">
            <input
              type="checkbox"
              checked={nights}
              onChange={(e) => setNights(e.target.checked)}
              className="w-4 h-4 accent-[#ffb020]"
            />
            Учитывать ночные заявки (+15% операций)
          </label>

          <div className="flex flex-wrap gap-2 pt-1">
            <button className="btn btn-ghost !py-1.5 !px-3 text-sm" onClick={reset}>↺ Сброс</button>
            <button className="btn btn-ghost !py-1.5 !px-3 text-sm" onClick={randomize}>🎲 Случайный профиль</button>
            <button className="btn btn-ghost !py-1.5 !px-3 text-sm" onClick={exportCalc}>
              {copied ? '✓ Скопировано' : '⤓ Экспорт расчёта'}
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-6">
            <div className="kicker mb-2">экономия в месяц</div>
            <div className="display text-4xl sm:text-6xl glow-text">{fmtMoney(savings)}</div>
            <div className="font-mono text-xs text-cool mt-3 space-y-1">
              <div>{effOps.toFixed(0)} опер./день × {minutes} мин = {(effOps * minutes / 60).toFixed(1)} ч/день</div>
              <div>{(effOps * minutes / 60).toFixed(1)} ч × {workdays} дн. = {manualH.toFixed(0)} ч/мес руками</div>
              <div>минус автоматизация {autoH.toFixed(0)} ч и проверка {verifyH.toFixed(0)} ч = {savedH.toFixed(0)} ч свободно</div>
              <div>{savedH.toFixed(0)} ч × {rate} ₽/ч = {fmtMoney(savings)}/мес</div>
              <div className="text-spark">за {horizon} мес: {fmtMoney(cumulative)}</div>
            </div>
          </div>

          <div className="card p-5">
            <div className="kicker mb-3">часы в месяц · до и после</div>
            <svg viewBox="0 0 320 190" className="w-full" role="img" aria-label="Сравнение часов в месяц">
              <defs>
                <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="6" height="6" fill="#e879f9" opacity="0.25" />
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#e879f9" strokeWidth="2" />
                </pattern>
              </defs>
              {[30, 70, 110, 150].map((y) => (
                <line key={y} x1="10" y1={y} x2="310" y2={y} stroke="#24344d" strokeWidth="1" />
              ))}
              <rect x="40" y={150 - bar(manualH)} width="60" height={bar(manualH)} rx="4" fill="#fb4d5c" opacity="0.85" />
              <rect x="140" y={150 - bar(autoH)} width="60" height={bar(autoH)} rx="4" fill="#22d3ee" opacity="0.85" />
              <rect x="240" y={150 - bar(verifyH)} width="60" height={bar(verifyH)} rx="4" fill="url(#hatch)" stroke="#e879f9" />
              <text x="70" y={144 - bar(manualH)} textAnchor="middle" fill="#f3e9d8" fontSize="12" fontFamily="monospace">{manualH.toFixed(0)} ч</text>
              <text x="170" y={144 - bar(autoH)} textAnchor="middle" fill="#f3e9d8" fontSize="12" fontFamily="monospace">{autoH.toFixed(0)} ч</text>
              <text x="270" y={144 - bar(verifyH)} textAnchor="middle" fill="#f3e9d8" fontSize="12" fontFamily="monospace">{verifyH.toFixed(0)} ч</text>
              <text x="70" y="172" textAnchor="middle" fill="#9fb3cd" fontSize="11">руками</text>
              <text x="170" y="172" textAnchor="middle" fill="#9fb3cd" fontSize="11">автоматизация</text>
              <text x="270" y="172" textAnchor="middle" fill="#9fb3cd" fontSize="11">проверка</text>
            </svg>
          </div>

          <button onClick={send} disabled={status === 'sending'} className="btn btn-primary w-full !py-4 text-lg">
            {status === 'sending' ? '⏳ Отправляем...' : '📱 Отправить результат в Telegram'}
          </button>
          {statusText && (
            <div className={`text-center text-sm ${status === 'ok' ? 'text-ok' : status === 'error' ? 'text-bad' : 'text-cool'}`}>
              {statusText}
            </div>
          )}

          <div className="card p-4 space-y-3 border-flow/40">
            <div className="text-sm text-cool">
              Хотите сообщение <span className="text-sand font-semibold">себе</span>, а не автору?
              Откройте Telegram, найдите поиском бота <span className="font-mono text-flow">{BOT_USERNAME}</span> и
              отправьте ему команду <span className="font-mono text-sand">/start</span>. Затем нажмите кнопку ниже —
              сервер найдёт ваш /start и доставит расчёт в ваш чат. Ссылка t.me в России может не открываться
              без VPN, поэтому ищите бота поиском внутри Telegram.
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button className="btn btn-ghost flex-1" onClick={copyBot}>
                {copiedBot ? '✓ Username скопирован' : '📋 Скопировать username бота'}
              </button>
              <button className="btn btn-ai flex-1" onClick={claimToMe} disabled={claim === 'busy'}>
                {claim === 'busy' ? '⏳ Ищем ваш /start...' : 'Я отправил(а) /start — отправить мне'}
              </button>
            </div>
            {claimMsg && (
              <div className={`text-center text-sm ${claim === 'ok' ? 'text-ok' : claim === 'err' ? 'text-bad' : 'text-cool'}`}>
                {claimMsg}
              </div>
            )}
          </div>

          <div className="text-center text-xs text-cool">
            Реальная интеграция: запрос идёт через сервер Vercel, поэтому VPN не нужен
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: '🛡️', hue: '#22d3ee', title: 'Надёжность через retry', text: 'Сбой в симуляции не уронил сценарий: backoff, повторные попытки и проверка данных после восстановления.' },
          { icon: '🧑‍⚖️', hue: '#e879f9', title: 'Human-in-the-loop', text: 'Отметки на шаге проверки реально перегенерировали вывод: AI не отправляет ничего без подтверждения человека.' },
          { icon: '💰', hue: '#ffb020', title: 'Язык денег', text: 'Расчёт открыт и редактируем: часы, ставка, доля автоматизации и накладные на проверку — без магии и скрытых коэффициентов.' }
        ].map((p, i) => (
          <div key={i} className="card card-hover p-5 reveal" style={{ animationDelay: `${i * 90}ms` }}>
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3"
              style={{ background: `${p.hue}1a`, border: `1px solid ${p.hue}66` }}
            >
              {p.icon}
            </div>
            <div className="display text-sand mb-1">{p.title}</div>
            <p className="text-sm text-cool">{p.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
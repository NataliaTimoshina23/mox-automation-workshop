'use client';

import { useState } from 'react';
import { Scenario } from '@/lib/scenarios';

interface ROICalculatorProps {
  scenario: Scenario;
}

type SendStatus = 'idle' | 'sending' | 'ok' | 'error';

const WORK_DAYS = 22;

export default function ROICalculator({ scenario }: ROICalculatorProps) {
  const [ops, setOps] = useState(scenario.roiDefaults.opsPerDay);
  const [minutes, setMinutes] = useState(scenario.roiDefaults.minutesPerOp);
  const [rate, setRate] = useState(500);
  const [status, setStatus] = useState<SendStatus>('idle');
  const [statusText, setStatusText] = useState('');

  const hoursPerDay = (ops * minutes) / 60;
  const hoursPerMonth = hoursPerDay * WORK_DAYS;
  const savings = Math.round(hoursPerMonth * rate);

  const send = async () => {
    setStatus('sending');
    setStatusText('Отправляем...');
    try {
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: [
            scenario.telegramIntro,
            '',
            `Процесс: ${scenario.description}`,
            `Схема: ${scenario.pipeline.map((p) => p.label).join(' → ')}`,
            '',
            `📊 Потенциальная экономия: ${savings.toLocaleString('ru-RU')} ₽/мес`,
            `Формула: ${ops} опер. × ${minutes} мин × ${WORK_DAYS} дн. × ${rate} ₽/ч`
          ].join('\n')
        })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setStatus('ok');
        setStatusText('✅ Сообщение доставлено в Telegram — проверьте чат с ботом!');
      } else {
        setStatus('error');
        setStatusText(`❌ ${data.error ?? `Ошибка ${response.status}`}`);
      }
    } catch {
      setStatus('error');
      setStatusText('❌ Сеть недоступна');
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">
          Выгода автоматизации
        </h2>
        <p className="text-slate-600 dark:text-slate-300">
          Расчёт прозрачный: подставьте свои числа, формула открыта
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {scenario.opsLabel}: {ops}
            </label>
            <input
              type="range"
              min="1"
              max="100"
              value={ops}
              onChange={(e) => setOps(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {scenario.minutesLabel}: {minutes}
            </label>
            <input
              type="range"
              min="1"
              max="120"
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Ставка сотрудника, ₽/час
            </label>
            <input
              type="number"
              value={rate}
              min={0}
              step={50}
              onChange={(e) => setRate(Number(e.target.value) || 0)}
              className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              По умолчанию 500 ₽/час — подставьте реальную ставку того, кто делает эту работу руками
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-1 text-sm text-slate-600 dark:text-slate-400">
          <div>
            {ops} опер./день × {minutes} мин = {hoursPerDay.toFixed(1)} ч/день
          </div>
          <div>
            {hoursPerDay.toFixed(1)} ч × {WORK_DAYS} рабочих дня = {hoursPerMonth.toFixed(0)} ч/мес
          </div>
          <div>
            {hoursPerMonth.toFixed(0)} ч × {rate} ₽/ч ={' '}
            <span className="text-xl font-bold text-green-600 dark:text-green-400">
              {savings.toLocaleString('ru-RU')} ₽/мес
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={send}
        disabled={status === 'sending'}
        className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-semibold transition-colors text-lg"
      >
        {status === 'sending' ? '⏳ Отправляем...' : '📱 Отправить результат в Telegram'}
      </button>

      {statusText && (
        <div
          className={`text-center text-sm ${
            status === 'ok'
              ? 'text-green-600 dark:text-green-400'
              : status === 'error'
              ? 'text-red-600 dark:text-red-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {statusText}
        </div>
      )}

      <div className="text-center text-sm text-slate-500 dark:text-slate-400">
        Это реальная интеграция: запрос идёт через сервер Vercel, поэтому VPN не нужен
      </div>
    </div>
  );
}
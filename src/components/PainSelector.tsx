'use client';

import { useState } from 'react';
import { scenarios } from '@/lib/scenarios';

interface PainSelectorProps {
  onSelect: (pain: string) => void;
}

export default function PainSelector({ onSelect }: PainSelectorProps) {
  const [custom, setCustom] = useState('');

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">
          Какую боль автоматизируем?
        </h2>
        <p className="text-slate-600 dark:text-slate-300">
          Карточки — готовые примеры с разным содержанием. Или опишите свой процесс — схема соберётся под ваш текст
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {scenarios.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-md hover:shadow-lg transition-shadow text-left"
          >
            <div className="text-4xl mb-3">{s.icon}</div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              {s.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {s.description}
            </p>
          </button>
        ))}
      </div>

      <div className="pt-2">
        <label
          htmlFor="custom-pain"
          className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2"
        >
          Свой процесс своими словами
        </label>
        <textarea
          id="custom-pain"
          value={custom}
          onChange={(e) => setCustom(e.currentTarget.value)}
          placeholder="Например: менеджеры получают заявки на почту и вручную переносят их в таблицу, из-за этого заявки теряются..."
          className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white resize-none"
          rows={3}
        />
        <div className="flex items-center justify-between gap-3 mt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            По этому описанию AI соберёт персональный пайплайн: схема, симуляция и расчёт будут построены именно под ваш текст
          </p>
          <button
            onClick={() => custom.trim() && onSelect(custom.trim())}
            disabled={!custom.trim()}
            className="shrink-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg font-semibold transition-colors"
          >
            Построить мою схему →
          </button>
        </div>
      </div>
    </div>
  );
}
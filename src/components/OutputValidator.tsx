'use client';

import { useState } from 'react';
import { Scenario } from '@/lib/scenarios';

interface OutputValidatorProps {
  scenario: Scenario;
  onNext: () => void;
}

export default function OutputValidator({ scenario, onNext }: OutputValidatorProps) {
  const [flagged, setFlagged] = useState<number[]>([]);
  const [confirmed, setConfirmed] = useState(false);

  const toggle = (i: number) =>
    setFlagged((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">
          Проверка AI-вывода
        </h2>
        <p className="text-slate-600 dark:text-slate-300">
          Кликните по строке, если значение выглядит подозрительно, — отметка уйдёт в следующую итерацию
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 space-y-3">
        {scenario.validation.map((field, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            className={`w-full flex justify-between items-center gap-4 p-3 rounded text-left transition-colors ${
              flagged.includes(i)
                ? 'bg-orange-50 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-700'
                : 'bg-slate-50 dark:bg-slate-700/50 border border-transparent hover:border-slate-300 dark:hover:border-slate-500'
            }`}
          >
            <span className="text-slate-600 dark:text-slate-400">{field.label}:</span>
            <span className="font-semibold text-slate-900 dark:text-white text-right">
              {field.value} {flagged.includes(i) && '⚠️'}
            </span>
          </button>
        ))}

        <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 italic">
          {scenario.validationNote}
        </p>

        {flagged.length > 0 && (
          <p className="text-sm text-orange-700 dark:text-orange-300">
            Отметок: {flagged.length}. В боевой системе отметки уходят в промпт перегенерации —
            здесь я показываю сам принцип human-in-the-loop.
          </p>
        )}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => setConfirmed(true)}
          className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
        >
          ✓ Данные корректны
        </button>
        {confirmed && (
          <button
            onClick={onNext}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
          >
            К расчёту выгоды →
          </button>
        )}
      </div>
    </div>
  );
}
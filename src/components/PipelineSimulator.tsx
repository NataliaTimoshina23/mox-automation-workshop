'use client';

import { useEffect, useState } from 'react';
import { Scenario } from '@/lib/scenarios';

interface PipelineSimulatorProps {
  scenario: Scenario;
  onNext: () => void;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function PipelineSimulator({ scenario, onNext }: PipelineSimulatorProps) {
  const [visible, setVisible] = useState(0);
  const [phase, setPhase] = useState<'running' | 'error' | 'complete'>('running');

  useEffect(() => {
    let cancelled = false;
    setVisible(0);
    setPhase('running');

    const run = async () => {
      for (let i = 0; i < scenario.logs.length; i++) {
        await sleep(i === 0 ? 400 : 900);
        if (cancelled) return;
        setVisible(i + 1);
        if (scenario.logs[i].kind === 'error') setPhase('error');
        if (i === scenario.logs.length - 1) setPhase('complete');
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [scenario]);

  const color = (kind: string) =>
    kind === 'error' ? 'text-red-400' : kind === 'ok' ? 'text-green-400' : 'text-slate-300';

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">
          Симуляция: {scenario.title}
        </h2>
        <p className="text-slate-600 dark:text-slate-300">
          Наблюдайте, как автоматизация обрабатывает задачу и переживает сбой
        </p>
      </div>

      <div className="bg-slate-900 rounded-lg p-6 font-mono text-sm min-h-[220px]">
        <div className="space-y-1">
          {scenario.logs.slice(0, visible).map((log, i) => (
            <div key={i} className={`whitespace-pre-wrap ${color(log.kind)}`}>
              {log.text}
            </div>
          ))}
        </div>
      </div>

      {phase === 'error' && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-red-600 dark:text-red-400 text-xl">⚠️</div>
            <div>
              <div className="font-semibold text-red-900 dark:text-red-300">Обнаружен сбой</div>
              <div className="text-sm text-red-700 dark:text-red-400 mt-1">
                Система не падает: выполняет повторные попытки и проверяет данные после восстановления
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'complete' && (
        <button
          onClick={onNext}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
        >
          Проверить результат →
        </button>
      )}
    </div>
  );
}
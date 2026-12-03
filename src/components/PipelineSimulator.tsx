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
        await sleep(i === 0 ? 400 : 850);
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

  const lineClass = (kind: string) =>
    kind === 'error'
      ? 'text-bad bg-[rgba(251,77,92,0.08)] border-l-2 border-bad pl-2'
      : kind === 'ok'
      ? 'text-ok'
      : 'text-cool';

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="kicker">шаг 3 · прогон под нагрузкой</div>
        <h2 className="display text-2xl sm:text-3xl text-sand">Симуляция: {scenario.title}</h2>
        <p className="text-cool">Автоматизация обрабатывает задачу и переживает сбой, не падая</p>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-line bg-[rgba(7,11,20,0.6)]">
          <span className="w-3 h-3 rounded-full bg-bad/80" />
          <span className="w-3 h-3 rounded-full bg-spark/80" />
          <span className="w-3 h-3 rounded-full bg-ok/80" />
          <span className="font-mono text-xs text-cool ml-2">worker-01 · pipeline.log</span>
          <span className="ml-auto chip inline-flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full inline-block ${
                phase === 'complete' ? 'bg-ok' : 'bg-spark pulse-dot'
              }`}
            />
            {phase === 'complete' ? 'завершено' : 'live'}
          </span>
        </div>
        <div className="p-4 font-mono text-sm min-h-[260px] space-y-1.5 bg-[rgba(7,11,20,0.45)]">
          {scenario.logs.slice(0, visible).map((log, i) => (
            <div
              key={i}
              className={`whitespace-pre-wrap reveal ${lineClass(log.kind)} ${
                i === visible - 1 && phase !== 'complete' ? 'term-cursor' : ''
              }`}
            >
              {log.text}
            </div>
          ))}
        </div>
      </div>

      {phase === 'error' && (
        <div className="card p-4 border-bad/50 stage-in">
          <div className="flex items-start gap-3">
            <span className="text-bad text-xl">⚠️</span>
            <div>
              <div className="display text-bad">Обнаружен сбой</div>
              <div className="text-sm text-cool mt-1">
                Система не падает: повторные попытки с backoff и проверка данных после
                восстановления
              </div>
              <div className="font-mono text-xs text-spark mt-2">retry 1/3 · backoff 2s · fallback: очередь</div>
            </div>
          </div>
        </div>
      )}

      {phase === 'complete' && (
        <div className="space-y-3 stage-in">
          <div className="chip chip-on inline-flex">сбой пережит · данные проверены · смена закрыта</div>
          <button onClick={onNext} className="btn btn-primary w-full">
            Проверить результат →
          </button>
        </div>
      )}
    </div>
  );
}
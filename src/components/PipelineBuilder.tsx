'use client';

import { useEffect, useState } from 'react';
import { Scenario } from '@/lib/scenarios';

interface PipelineBuilderProps {
  scenario: Scenario;
  source: 'preset' | 'gemini' | 'template';
  onNext: () => void;
}

export default function PipelineBuilder({ scenario, source, onNext }: PipelineBuilderProps) {
  const [step, setStep] = useState(0);
  const steps = scenario.pipeline;

  useEffect(() => {
    setStep(0);
  }, [scenario.id, source]);

  useEffect(() => {
    if (step < steps.length) {
      const t = setTimeout(() => setStep(step + 1), 1200);
      return () => clearTimeout(t);
    }
  }, [step, steps.length]);

  const sourceNote =
    source === 'gemini'
      ? 'Схема сгенерирована моделью Gemini по вашему описанию'
      : source === 'template'
      ? 'Ключ LLM не подключён: схема собрана шаблонным генератором по вашему описанию'
      : 'Эталонная схема для выбранной боли';

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">
          {scenario.icon} Пайплайн: {scenario.title}
        </h2>
        <p className="text-slate-600 dark:text-slate-300">{sourceNote}</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6">
        <div className="space-y-4">
          {steps.map((s, i) => (
            <div
              key={i}
              className={`flex items-start gap-4 p-4 rounded-lg transition-all ${
                i < step
                  ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                  : i === step
                  ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 animate-pulse'
                  : 'bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 opacity-50'
              }`}
            >
              <div className="text-2xl">{s.icon}</div>
              <div className="flex-1">
                <div className="font-semibold text-slate-900 dark:text-white">{s.label}</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">{s.description}</div>
              </div>
              {i < step && <div className="text-green-600 dark:text-green-400">✓</div>}
            </div>
          ))}
        </div>
      </div>

      {step === steps.length && (
        <button
          onClick={onNext}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
        >
          Запустить симуляцию →
        </button>
      )}
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
import { Scenario } from '@/lib/scenarios';

interface PipelineBuilderProps {
  scenario: Scenario;
  source: 'preset' | 'gemini' | 'gigachat' | 'template';
  onNext: () => void;
}

const nodeHues = ['#ffb020', '#e879f9', '#34d399', '#22d3ee'];

export default function PipelineBuilder({ scenario, source, onNext }: PipelineBuilderProps) {
  const [step, setStep] = useState(0);
  const steps = scenario.pipeline;

  useEffect(() => {
    setStep(0);
  }, [scenario.id, source]);

  useEffect(() => {
    if (step < steps.length) {
      const t = setTimeout(() => setStep(step + 1), 900);
      return () => clearTimeout(t);
    }
  }, [step, steps.length]);

  const sourceNote =
    source === 'gigachat'
      ? 'схема сгенерирована моделью GigaChat по вашему описанию'
      : source === 'gemini'
      ? 'схема сгенерирована моделью Gemini по вашему описанию'
      : source === 'template'
      ? 'ключ LLM не подключён: схема собрана шаблонным генератором по вашему описанию'
      : 'эталонная схема для выбранной боли';

  const sourceHue =
    source === 'gigachat' || source === 'gemini' ? '#e879f9' : source === 'template' ? '#ffb020' : '#9fb3cd';

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="kicker">шаг 2 · архитектура</div>
        <h2 className="display text-2xl sm:text-3xl text-sand">
          {scenario.icon} {scenario.title}
        </h2>
        <span
          className="chip !whitespace-normal max-w-full text-center px-3 py-1"
          style={{ borderColor: `${sourceHue}88`, color: sourceHue }}
        >
          {sourceNote}
        </span>
      </div>

      <div className="card p-5">
        <div className="flex flex-col md:flex-row items-stretch">
          {steps.map((s, i) => (
            <div key={i} className="contents">
              {i > 0 && (
                <div className="flex items-center justify-center py-1 md:py-0 md:flex-1">
                  <svg viewBox="0 0 12 100" preserveAspectRatio="none" className="md:hidden h-8 w-3">
                    <line
                      x1="6" y1="0" x2="6" y2="100"
                      stroke="#22d3ee" strokeWidth="2"
                      className={i <= step ? 'flow-line' : ''}
                      opacity={i <= step ? 0.9 : 0.2}
                    />
                  </svg>
                  <svg viewBox="0 0 100 12" preserveAspectRatio="none" className="hidden md:block w-full h-3">
                    <line
                      x1="0" y1="6" x2="100" y2="6"
                      stroke="#22d3ee" strokeWidth="2"
                      className={i <= step ? 'flow-line' : ''}
                      opacity={i <= step ? 0.9 : 0.2}
                    />
                  </svg>
                </div>
              )}
              <div
                className={`md:flex-1 rounded-xl p-4 border transition-all duration-300 ${
                  i < step
                    ? 'opacity-100'
                    : i === step
                    ? 'opacity-100 animate-pulse'
                    : 'opacity-35'
                }`}
                style={{
                  borderColor: i <= step ? `${nodeHues[i]}66` : '#24344d',
                  background: i <= step ? `${nodeHues[i]}0d` : 'rgba(11,18,32,0.6)',
                  boxShadow: i < step ? `0 0 20px ${nodeHues[i]}1f` : 'none'
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                    style={{ background: `${nodeHues[i]}1a`, border: `1px solid ${nodeHues[i]}55` }}
                  >
                    {s.icon}
                  </span>
                  <span className="font-mono text-xs" style={{ color: nodeHues[i] }}>
                    узел {i + 1}
                  </span>
                  {i < step && <span className="ml-auto text-ok">✓</span>}
                </div>
                <div className="display text-sand">{s.label}</div>
                <div className="text-sm text-cool mt-1">{s.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {step === steps.length && (
        <button onClick={onNext} className="btn btn-primary w-full stage-in">
          Запустить симуляцию →
        </button>
      )}
    </div>
  );
}ы
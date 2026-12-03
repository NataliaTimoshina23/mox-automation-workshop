'use client';

import { useState } from 'react';
import { Scenario, scenarios } from '@/lib/scenarios';
import PainSelector from '@/components/PainSelector';
import PipelineBuilder from '@/components/PipelineBuilder';
import PipelineSimulator from '@/components/PipelineSimulator';
import OutputValidator from '@/components/OutputValidator';
import ROICalculator from '@/components/ROICalculator';

type Stage = 'pain' | 'pipeline' | 'simulate' | 'validate' | 'roi';
type Source = 'preset' | 'gemini' | 'template';

const stageOrder: Stage[] = ['pain', 'pipeline', 'simulate', 'validate', 'roi'];

const stageLabels: Record<Stage, string> = {
  pain: 'Боль',
  pipeline: 'Пайплайн',
  simulate: 'Запуск',
  validate: 'Проверка',
  roi: 'Выгода'
};

export default function Home() {
  const [stage, setStage] = useState<Stage>('pain');
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [source, setSource] = useState<Source>('preset');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const currentIndex = stageOrder.indexOf(stage);

  const onSelect = async (pain: string) => {
    const preset = scenarios.find((s) => s.id === pain);
    if (preset) {
      setScenario(preset);
      setSource('preset');
      setStage('pipeline');
      return;
    }
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pain })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'не удалось построить схему');
      setScenario(data.scenario);
      setSource(data.source);
      setStage('pipeline');
    } catch (e) {
      setLoadError(`Не удалось построить схему: ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (currentIndex > 0) setStage(stageOrder[currentIndex - 1]);
  };

  const restart = () => {
    setStage('pain');
    setScenario(null);
    setSource('preset');
    setLoadError('');
  };

  const scenarioKey = scenario ? `${scenario.id}-${source}` : 'none';

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="mb-6 text-center">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Цех автоматизации
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            Интерактивная демонстрация того, как я строю автоматизации: от боли бизнеса до рабочей интеграции
          </p>
        </header>

        <nav className="mb-6 flex flex-wrap justify-center gap-2" aria-label="Шаги сценария">
          {stageOrder.map((s, i) => (
            <button
              key={s}
              onClick={() => i <= currentIndex && setStage(s)}
              disabled={i > currentIndex}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                i === currentIndex
                  ? 'bg-blue-600 text-white'
                  : i < currentIndex
                  ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/60'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              {i + 1}. {stageLabels[s]}
            </button>
          ))}
        </nav>

        {stage !== 'pain' && (
          <div className="mb-6 flex justify-between gap-3">
            <button
              onClick={goBack}
              className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            >
              ← Назад
            </button>
            <button
              onClick={restart}
              className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            >
              ↺ Начать заново
            </button>
          </div>
        )}

        {stage === 'pain' && !loading && (
          <section className="mb-8 rounded-lg bg-white/70 dark:bg-slate-800/70 p-5 text-sm text-slate-700 dark:text-slate-300 space-y-2">
            <h2 className="font-semibold text-slate-900 dark:text-white">Что это?</h2>
            <p>
              Это демо-цех. Вы играете роль клиента: выбираете боль бизнеса или описываете свой
              процесс — и получаете персональную схему автоматизации: пайплайн, симуляцию со
              сбоем и восстановлением, проверку вывода AI и расчёт выгоды в рублях.
            </p>
            <p>
              Каждый шаг — один из моих принципов как AI-интегратора. В конце вы отправите
              результат в настоящий Telegram и увидите живую интеграцию, а не демку.
            </p>
          </section>
        )}

        {stage === 'pain' && !loading && <PainSelector onSelect={onSelect} />}

        {loading && (
          <div className="text-center py-16 text-slate-600 dark:text-slate-300 animate-pulse">
            🤖 Собираем схему по вашему описанию...
          </div>
        )}

        {loadError && (
          <div className="text-center py-4 text-red-600 dark:text-red-400">{loadError}</div>
        )}

        {scenario && !loading && stage === 'pipeline' && (
          <PipelineBuilder
            key={scenarioKey}
            scenario={scenario}
            source={source}
            onNext={() => setStage('simulate')}
          />
        )}

        {scenario && stage === 'simulate' && (
          <PipelineSimulator key={scenarioKey} scenario={scenario} onNext={() => setStage('validate')} />
        )}

        {scenario && stage === 'validate' && (
          <OutputValidator key={scenarioKey} scenario={scenario} onNext={() => setStage('roi')} />
        )}

        {scenario && stage === 'roi' && <ROICalculator key={scenarioKey} scenario={scenario} />}
      </div>
    </main>
  );
}
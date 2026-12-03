import { NextResponse } from 'next/server';
import { buildScenarioFromText, generateWithGemini } from '@/lib/generateScenario';

export async function POST(request: Request) {
  let payload: { text?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Некорректный JSON' }, { status: 400 });
  }

  const text = payload.text;
  if (!text || typeof text !== 'string' || text.trim().length < 10) {
    return NextResponse.json(
      { error: 'Опишите процесс подробнее: минимум 10 символов' },
      { status: 400 }
    );
  }

  const key = process.env.GEMINI_API_KEY;
  if (key) {
    try {
      const scenario = await generateWithGemini(text.trim(), key);
      return NextResponse.json({ scenario, source: 'gemini' });
    } catch {
      // LLM недоступна — честно падаем на шаблонный генератор
    }
  }

  return NextResponse.json({ scenario: buildScenarioFromText(text.trim()), source: 'template' });
}
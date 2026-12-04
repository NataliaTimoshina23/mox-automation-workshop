import { NextResponse } from 'next/server';
import { buildScenarioFromText, generateWithGigaChat, generateWithGemini } from '@/lib/generateScenario';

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

  const errors: string[] = [];

  const gigaKey = process.env.GIGACHAT_AUTH_KEY;
  if (gigaKey) {
    try {
      const scenario = await generateWithGigaChat(text.trim(), gigaKey);
      return NextResponse.json({ scenario, source: 'gigachat' });
    } catch (e) {
      errors.push(`gigachat: ${(e as Error).message}`);
    }
  } else {
    errors.push('gigachat: нет GIGACHAT_AUTH_KEY в окружении сервера');
  }

  const gemKey = process.env.GEMINI_API_KEY;
  if (gemKey) {
    try {
      const scenario = await generateWithGemini(text.trim(), gemKey);
      return NextResponse.json({ scenario, source: 'gemini' });
    } catch (e) {
      errors.push(`gemini: ${(e as Error).message}`);
    }
  } else {
    errors.push('gemini: нет GEMINI_API_KEY');
  }

  return NextResponse.json({
    scenario: buildScenarioFromText(text.trim()),
    source: 'template',
    llmError: errors.join(' | ')
  });
}
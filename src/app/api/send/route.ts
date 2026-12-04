import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  let payload: { text?: string; chatId?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Некорректный JSON в теле запроса' }, { status: 400 });
  }

  const text = payload.text;
  if (!text || typeof text !== 'string') {
    return NextResponse.json({ error: 'Поле text обязательно' }, { status: 400 });
  }

  if (payload.chatId !== undefined && !/^\d{5,15}$/.test(payload.chatId)) {
    return NextResponse.json({ error: 'Некорректный chatId' }, { status: 400 });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = payload.chatId ?? process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return NextResponse.json(
      { error: 'Сервер не сконфигурирован: нет TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(10_000)
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: `Telegram API ответил ${response.status}: ${data?.description ?? 'без описания'}` },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: `Telegram API недоступен: ${(err as Error).message}` },
      { status: 502 }
    );
  }
}

import { NextResponse } from 'next/server';

const FRESH_SECONDS = 180;

export async function GET() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return NextResponse.json({ error: 'Сервер не сконфигурирован: нет TELEGRAM_BOT_TOKEN' }, { status: 500 });
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates`, {
      signal: AbortSignal.timeout(10_000)
    });
    if (!res.ok) {
      return NextResponse.json({ error: `Telegram API ответил ${res.status}` }, { status: 502 });
    }
    const data = await res.json();
    const now = Math.floor(Date.now() / 1000);
    const starts = (data.result ?? []).filter(
      (u: { message?: { text?: string; date?: number; chat?: { id?: number } } }) =>
        u.message?.text?.trim().toLowerCase().startsWith('/start') &&
        now - (u.message.date ?? 0) <= FRESH_SECONDS
    );
    const last = starts[starts.length - 1];
    const chatId = last?.message?.chat?.id;
    if (!chatId) {
      return NextResponse.json(
        { error: 'Не нашли свежий /start за последние 3 минуты: откройте чат бота и нажмите Start' },
        { status: 404 }
      );
    }
    return NextResponse.json({ chatId: String(chatId) });
  } catch (e) {
    return NextResponse.json({ error: `Telegram API недоступен: ${(e as Error).message}` }, { status: 502 });
  }
}

import OpenAI from 'openai';
import { NextResponse } from 'next/server';

// Inisialisasi client OpenAI yang diarahkan ke 9router lokal
const openai = new OpenAI({
  apiKey: process.env.AI_API_KEY || 'sk-4364f702d84ab031-mxxnub-734175ed',
  baseURL: process.env.AI_BASE_URL || 'http://localhost:20128/v1',
});

export async function POST(req: Request) {
  try {
    const { messages, model = 'gpt-4o' } = await req.json();

    const completion = await openai.chat.completions.create({
      model: model, // Menggunakan model dari 9router (bisa gpt-4o, claude-3-5-sonnet, dll)
      messages: [
        { role: 'system', content: 'Anda adalah Asisten Cerdas MBG Finance. Bantu pengguna terkait keuangan, sistem, atau pertanyaan umum dengan ramah, profesional, dan bahasa Indonesia.' },
        ...messages
      ],
      temperature: 0.7,
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (error: any) {
    console.error('AI API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Gagal menghubungi server AI 9router' },
      { status: 500 }
    );
  }
}

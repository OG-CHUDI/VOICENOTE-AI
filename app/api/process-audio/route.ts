import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('audio') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No audio file provided', code: 'UPLOAD_FAILED' }, { status: 400 });
    }

    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      return NextResponse.json({
        error: 'GROQ_API_KEY not configured. Get a free key at console.groq.com',
        code: 'TRANSCRIPTION_FAILED',
      }, { status: 500 });
    }

    // ── Step 1: Transcribe with Groq Whisper (free) ────────────────────────
    // Groq hosts whisper-large-v3 — same model as OpenAI, on the free tier
    const whisperForm = new FormData();
    whisperForm.append('file', file);
    whisperForm.append('model', 'whisper-large-v3');
    whisperForm.append('response_format', 'text');

    const whisperRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${groqKey}` },
      body: whisperForm,
    });

    if (!whisperRes.ok) {
      const err = await whisperRes.text();
      console.error('Groq Whisper error:', err);
      return NextResponse.json({ error: 'Transcription failed. Please try again.', code: 'TRANSCRIPTION_FAILED' }, { status: 502 });
    }

    const transcript = (await whisperRes.text()).trim();

    if (!transcript) {
      return NextResponse.json({ error: 'No speech detected in the audio.', code: 'TRANSCRIPTION_FAILED' }, { status: 422 });
    }

    // ── Step 2: Summarize + key points with Groq Llama (free) ─────────────
    // llama-3.3-70b-versatile is Groq's best free model — fast and capable
    const prompt = `You are an expert at distilling voice notes and audio recordings into clear, structured notes.

Given the following transcript, produce:
1. A concise SUMMARY (2-4 sentences). Be clear and direct — no filler phrases.
2. KEY_POINTS: 3-7 bullet points capturing the most important ideas, decisions, or action items.

Respond ONLY with valid JSON in exactly this format (no markdown, no code fences):
{
  "summary": "...",
  "keyPoints": ["...", "...", "..."]
}

TRANSCRIPT:
${transcript}`;

    const llmRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1024,
        temperature: 0.3,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!llmRes.ok) {
      const err = await llmRes.text();
      console.error('Groq LLM error:', err);
      return NextResponse.json({ error: 'Summarization failed. Please try again.', code: 'SUMMARIZATION_FAILED' }, { status: 502 });
    }

    const llmData = await llmRes.json();
    const rawText = llmData.choices?.[0]?.message?.content ?? '';

    let summary = '';
    let keyPoints: string[] = [];

    try {
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      summary = parsed.summary ?? '';
      keyPoints = Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [];
    } catch {
      summary = 'Could not generate a structured summary. Please review the transcript below.';
      keyPoints = [];
    }

    return NextResponse.json({ transcript, summary, keyPoints });

  } catch (err) {
    console.error('process-audio error:', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.', code: 'UNKNOWN' }, { status: 500 });
  }
}

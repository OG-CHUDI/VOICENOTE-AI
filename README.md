# 🎙 VoiceNote AI

> Upload any voice note or audio recording and instantly get a clean transcript, AI-generated summary, and key points.

---

## ✨ What it does

| Step | What happens |
|------|-------------|
| 1 | You upload an audio file (MP3, WAV, OGG, M4A, FLAC, WEBM) |
| 2 | **OpenAI Whisper** transcribes the speech to text |
| 3 | **Claude (claude-sonnet-4-6)** generates a concise summary + key points |
| 4 | Results display: Summary → Key Points → Full Transcript |

---

## 🚀 Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up API keys

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add:

```
OPENAI_API_KEY=sk-...          # https://platform.openai.com/api-keys
ANTHROPIC_API_KEY=sk-ant-...   # https://console.anthropic.com/
```

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 📁 Project structure

```
voicenote-ai/
├── app/
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Single-page app (hero + upload + results)
│   ├── globals.css                 # Design system (dark studio aesthetic)
│   └── api/
│       └── process-audio/
│           └── route.ts            # Whisper → Claude pipeline
├── components/
│   ├── upload-zone.tsx             # Drag-and-drop file picker
│   ├── processing-state.tsx        # Animated step-by-step progress UI
│   ├── results-section.tsx         # Summary, key points, transcript display
│   └── waveform-animation.tsx      # Animated waveform bars
└── lib/
    └── types.ts                    # Shared TypeScript types
```

---

## 🎨 Design

Dark broadcast-studio aesthetic:
- **DM Serif Display** for display text
- **DM Mono** for transcript and labels
- **Outfit** for UI chrome
- Amber recording-light accent colour
- Animated waveform bars during processing
- Grain texture overlay

---

## ⚙️ Tech stack

- **Next.js 15** (App Router)
- **React 19** + TypeScript
- **OpenAI Whisper API** — speech-to-text
- **Anthropic Claude API** — summarization + key points
- **CSS custom properties** — no component library

---

## 🔧 Troubleshooting

```bash
rm -rf .next node_modules/.cache && npm run dev
```

### Common issues

| Problem | Fix |
|---------|-----|
| `OPENAI_API_KEY not configured` | Add key to `.env.local` |
| `ANTHROPIC_API_KEY not configured` | Add key to `.env.local` |
| File too large | Max 25 MB (Whisper limit) |
| Unsupported format | Use MP3, WAV, OGG, M4A, or FLAC |

---

## 📋 PRD compliance

- ✅ Audio upload (drag-and-drop + file picker)
- ✅ Whisper transcription
- ✅ AI summary (Claude)
- ✅ Key points extraction
- ✅ Copy transcript / summary
- ✅ Download as `.txt`
- ✅ Loading states (uploading → transcribing → summarising)
- ✅ Error states (unsupported file, upload failure, processing error)
- ✅ Single-page experience
- ✅ No auth, no database

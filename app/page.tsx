'use client';

import { useState, useCallback } from 'react';
import UploadZone from '@/components/upload-zone';
import ProcessingState from '@/components/processing-state';
import ResultsSection from '@/components/results-section';
import WaveformAnimation from '@/components/waveform-animation';
import { AppState, ProcessingResult } from '@/lib/types';

export default function HomePage() {
  const [appState, setAppState]   = useState<AppState>('idle');
  const [file, setFile]           = useState<File | null>(null);
  const [result, setResult]       = useState<ProcessingResult | null>(null);
  const [error, setError]         = useState<string | null>(null);

  const isProcessing = ['uploading', 'transcribing', 'summarizing'].includes(appState);
  const isDone       = appState === 'done';
  const isError      = appState === 'error';

  const reset = useCallback(() => {
    setAppState('idle');
    setFile(null);
    setResult(null);
    setError(null);
  }, []);

  const handleFile = useCallback(async (f: File) => {
    setFile(f);
    setError(null);
    setResult(null);

    try {
      // ── Uploading ────────────────────────────────────────────
      setAppState('uploading');
      const fd = new FormData();
      fd.append('audio', f);

      // Fake a short uploading phase for UX
      await new Promise(r => setTimeout(r, 600));

      // ── Transcribing (show state while request is in flight) ──
      setAppState('transcribing');

      // After a brief visual pause, flip to summarizing mid-flight
      // We do this via a timer so UX feels progressive
      const summaryTimer = setTimeout(() => setAppState('summarizing'), 4000);

      const res = await fetch('/api/process-audio', { method: 'POST', body: fd });
      clearTimeout(summaryTimer);

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Processing failed. Please try again.');
      }

      setAppState('summarizing'); // ensure UI matches even if response was fast
      await new Promise(r => setTimeout(r, 400)); // brief pause before showing results

      const data: ProcessingResult = await res.json();
      setResult(data);
      setAppState('done');

    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(msg);
      setAppState('error');
    }
  }, []);

  const handleUploadError = useCallback((msg: string) => {
    setError(msg);
    setAppState('error');
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <header style={{
        borderBottom: '1px solid var(--line)',
        position: 'sticky', top: 0, zIndex: 20,
        background: 'rgba(13,13,15,0.85)',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{
          maxWidth: '860px', margin: '0 auto',
          padding: '0 24px', height: '56px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '30px', height: '30px', borderRadius: '8px',
              background: 'var(--amber)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: '15px',
            }}>
              🎙
            </div>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: '18px',
              color: 'var(--text)', letterSpacing: '-0.02em',
            }}>
              VoiceNote <span style={{ color: 'var(--amber)' }}>AI</span>
            </span>
          </div>

          {/* Status chip */}
          {isProcessing && (
            <div className="badge badge-amber anim-fade-in">
              <div className="rec-dot" style={{ width: '6px', height: '6px' }} />
              Processing
            </div>
          )}
          {isDone && (
            <div className="badge badge-green anim-fade-in">
              ✓ Done
            </div>
          )}
        </div>
      </header>

      {/* ── Main ───────────────────────────────────────────────── */}
      <main style={{ flex: 1, maxWidth: '860px', width: '100%', margin: '0 auto', padding: '40px 24px 80px' }}>

        {/* ── IDLE / HERO ───────────────────────────────────────── */}
        {(appState === 'idle' || isError) && (
          <div className="anim-fade-up">

            {/* Hero text */}
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              {/* Decorative bar */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '28px' }}>
                <WaveformAnimation bars={24} height={28} />
              </div>

              <div className="badge badge-amber" style={{ marginBottom: '20px', display: 'inline-flex' }}>
                <span>Powered by Whisper + Claude</span>
              </div>

              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(32px, 6vw, 54px)',
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
                color: 'var(--text)',
                marginBottom: '16px',
              }}>
                Turn voice notes into{' '}
                <span style={{ color: 'var(--amber)', fontStyle: 'italic' }}>
                  clear summaries
                </span>
              </h1>

              <p style={{
                fontSize: '17px',
                color: 'var(--text-2)',
                maxWidth: '480px',
                margin: '0 auto',
                lineHeight: 1.65,
              }}>
                Upload any audio recording and get a clean transcript, AI summary,
                and key points — in seconds.
              </p>

              {/* Feature pills */}
              <div style={{
                display: 'flex', gap: '8px', justifyContent: 'center',
                flexWrap: 'wrap', marginTop: '24px',
              }}>
                {['📝 Transcript', '✦ Summary', '◈ Key Points', '⬇ Download'].map(f => (
                  <span key={f} style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px', fontWeight: 500,
                    padding: '5px 12px',
                    borderRadius: '99px',
                    background: 'var(--ink-3)',
                    border: '1px solid var(--line-2)',
                    color: 'var(--text-2)',
                    letterSpacing: '0.04em',
                  }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>

            {/* Error banner */}
            {isError && error && (
              <div
                className="anim-scale-in"
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: '12px',
                  padding: '16px 20px',
                  background: 'var(--red-dim)',
                  border: '1px solid rgba(232,64,64,0.3)',
                  borderRadius: 'var(--radius-lg)',
                  marginBottom: '24px',
                }}
              >
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  background: 'var(--red)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, fontSize: '13px',
                }}>
                  ✕
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--red)', marginBottom: '2px' }}>
                    Something went wrong
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.5 }}>{error}</div>
                </div>
                <button
                  className="btn btn-ghost"
                  onClick={reset}
                  style={{ fontSize: '12px', padding: '6px 12px' }}
                >
                  Try again
                </button>
              </div>
            )}

            {/* Upload zone */}
            <div className="card">
              <UploadZone
                onFile={handleFile}
                onError={handleUploadError}
                disabled={isProcessing}
              />
            </div>

            {/* How it works */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
              marginTop: '32px',
            }}>
              {[
                { n: '01', title: 'Upload audio', desc: 'Drop any voice note, meeting, or lecture recording.' },
                { n: '02', title: 'AI processes it', desc: 'Whisper transcribes. Claude extracts the meaning.' },
                { n: '03', title: 'Get your notes', desc: 'Summary, key points, and full transcript — ready to copy.' },
              ].map(step => (
                <div key={step.n} className="card-inset" style={{ padding: '20px' }}>
                  <div style={{
                    fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 500,
                    color: 'var(--amber)', letterSpacing: '0.12em', marginBottom: '8px',
                  }}>
                    {step.n}
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
                    {step.title}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-2)', lineHeight: 1.6 }}>
                    {step.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PROCESSING ────────────────────────────────────────── */}
        {isProcessing && (
          <div className="card anim-scale-in">
            <ProcessingState state={appState} fileName={file?.name} />
          </div>
        )}

        {/* ── RESULTS ───────────────────────────────────────────── */}
        {isDone && result && (
          <ResultsSection
            result={result}
            fileName={file?.name}
            onReset={reset}
          />
        )}

      </main>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer style={{
        borderTop: '1px solid var(--line)',
        padding: '20px 24px',
        textAlign: 'center',
      }}>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-3)', letterSpacing: '0.04em' }}>
          VoiceNote AI · Files processed server-side · Not stored
        </p>
      </footer>
    </div>
  );
}

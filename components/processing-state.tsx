'use client';

import { AppState } from '@/lib/types';
import WaveformAnimation from './waveform-animation';

interface ProcessingStateProps {
  state: AppState;
  fileName?: string;
}

const STEPS: { id: AppState; label: string; sublabel: string }[] = [
  { id: 'uploading',    label: 'Uploading audio',        sublabel: 'Sending file to server…' },
  { id: 'transcribing', label: 'Transcribing speech',    sublabel: 'Converting audio to text with Whisper AI…' },
  { id: 'summarizing',  label: 'Analysing content',      sublabel: 'Extracting summary and key points…' },
];

const STEP_ORDER: AppState[] = ['uploading', 'transcribing', 'summarizing'];

function getProgress(state: AppState): number {
  const idx = STEP_ORDER.indexOf(state);
  if (idx < 0) return 0;
  // uploading → 20%, transcribing → 55%, summarizing → 85%
  return [20, 55, 85][idx] ?? 0;
}

export default function ProcessingState({ state, fileName }: ProcessingStateProps) {
  const progress = getProgress(state);
  const currentIdx = STEP_ORDER.indexOf(state);

  return (
    <div
      className="anim-scale-in"
      style={{
        padding: '48px 32px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '32px',
      }}
    >
      {/* Waveform + REC badge */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="rec-dot" />
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            fontWeight: 500,
            letterSpacing: '0.12em',
            color: 'var(--red)',
            textTransform: 'uppercase',
          }}>
            Processing
          </span>
        </div>
        <WaveformAnimation bars={20} height={40} />
      </div>

      {/* File name */}
      {fileName && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'var(--ink-3)',
          border: '1px solid var(--line)',
          borderRadius: '8px',
          padding: '8px 16px',
          maxWidth: '380px',
        }}>
          <span style={{ fontSize: '16px' }}>🎵</span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            color: 'var(--text-2)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {fileName}
          </span>
        </div>
      )}

      {/* Steps */}
      <div style={{ width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {STEPS.map((step, i) => {
          const isDone    = i < currentIdx;
          const isCurrent = i === currentIdx;
          const isPending = i > currentIdx;

          return (
            <div
              key={step.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '12px 16px',
                borderRadius: '10px',
                background: isCurrent ? 'var(--amber-dim)' : 'var(--ink-3)',
                border: `1px solid ${isCurrent ? 'rgba(245,166,35,0.3)' : 'var(--line)'}`,
                opacity: isPending ? 0.4 : 1,
                transition: 'all 0.4s ease',
              }}
            >
              {/* Status icon */}
              <div style={{
                width: '28px', height: '28px',
                borderRadius: '50%',
                background: isDone ? 'var(--green)' : isCurrent ? 'var(--amber)' : 'var(--ink-4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
                transition: 'background 0.3s ease',
                fontSize: '13px',
              }}>
                {isDone ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : isCurrent ? (
                  <div style={{
                    width: '12px', height: '12px',
                    border: '2px solid var(--ink)',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }} />
                ) : (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-3)', fontWeight: 500 }}>
                    {i + 1}
                  </span>
                )}
              </div>

              {/* Labels */}
              <div style={{ textAlign: 'left', flex: 1 }}>
                <div style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: isCurrent ? 'var(--amber)' : isDone ? 'var(--text)' : 'var(--text-3)',
                  marginBottom: '2px',
                  transition: 'color 0.3s',
                }}>
                  {step.label}
                </div>
                {isCurrent && (
                  <div style={{
                    fontSize: '11px',
                    color: 'var(--text-2)',
                    fontFamily: 'var(--font-mono)',
                    animation: 'fadeIn 0.3s ease',
                  }}>
                    {step.sublabel}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '8px',
        }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-3)' }}>
            {progress}%
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-3)' }}>
            This may take a moment
          </span>
        </div>
      </div>
    </div>
  );
}

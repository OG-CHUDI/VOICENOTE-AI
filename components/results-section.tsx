'use client';

import { useState, useCallback } from 'react';
import { ProcessingResult } from '@/lib/types';

interface ResultsSectionProps {
  result: ProcessingResult;
  fileName?: string;
  onReset: () => void;
}

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for environments without clipboard API
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      className={`btn btn-outline${copied ? ' copy-success' : ''}`}
      onClick={handleCopy}
      style={{ fontSize: '12px', padding: '7px 14px' }}
    >
      {copied ? (
        <>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="4" y="1" width="7" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M1 4.5V10a1 1 0 001 1h6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          {label}
        </>
      )}
    </button>
  );
}

function downloadText(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ResultsSection({ result, fileName, onReset }: ResultsSectionProps) {
  const { transcript, summary, keyPoints } = result;
  const [transcriptExpanded, setTranscriptExpanded] = useState(false);

  const fullText = `SUMMARY\n\n${summary}\n\nKEY POINTS\n\n${keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}\n\nFULL TRANSCRIPT\n\n${transcript}`;

  const handleDownload = useCallback(() => {
    const base = fileName ? fileName.replace(/\.[^.]+$/, '') : 'voicenote';
    downloadText(fullText, `${base}-summary.txt`);
  }, [fullText, fileName]);

  const previewLength = 400;
  const transcriptPreview = transcript.length > previewLength
    ? transcript.slice(0, previewLength) + '…'
    : transcript;

  return (
    <div className="anim-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── Done header bar ────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        padding: '14px 20px',
        background: 'var(--green-dim)',
        border: '1px solid rgba(61,186,122,0.25)',
        borderRadius: 'var(--radius-lg)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '28px', height: '28px',
            borderRadius: '50%',
            background: 'var(--green)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M2 6.5l3.5 3.5 5.5-6" stroke="white" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--green)' }}>
              Processing complete
            </div>
            {fileName && (
              <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-2)' }}>
                {fileName}
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-ghost"
            onClick={handleDownload}
            style={{ fontSize: '12px', padding: '7px 14px' }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M6 1v7M3 6l3 3 3-3M1 10h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Download .txt
          </button>
          <button
            className="btn btn-ghost"
            onClick={onReset}
            style={{ fontSize: '12px', padding: '7px 14px' }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 6a5 5 0 105-5H4M4 1L2 3l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            New file
          </button>
        </div>
      </div>

      {/* ── 1. SUMMARY ────────────────────────────────────────── */}
      <div
        className="card anim-fade-up delay-1"
        style={{ padding: '24px' }}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px', height: '32px',
              borderRadius: '8px',
              background: 'var(--amber-dim)',
              border: '1px solid rgba(245,166,35,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '15px',
            }}>✦</div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em' }}>
                Summary
              </div>
              <div className="section-label">AI-generated · concise</div>
            </div>
          </div>
          <CopyButton text={summary} label="Copy summary" />
        </div>

        <p style={{
          fontFamily: 'var(--font-display)',
          fontSize: '17px',
          lineHeight: 1.7,
          color: 'var(--text)',
          letterSpacing: '-0.01em',
        }}>
          {summary}
        </p>
      </div>

      {/* ── 2. KEY POINTS ─────────────────────────────────────── */}
      {keyPoints.length > 0 && (
        <div className="card anim-fade-up delay-2" style={{ padding: '24px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px', height: '32px',
                borderRadius: '8px',
                background: 'var(--ink-3)',
                border: '1px solid var(--line-2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '15px',
              }}>◈</div>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em' }}>
                  Key Points
                </div>
                <div className="section-label">{keyPoints.length} highlights extracted</div>
              </div>
            </div>
            <CopyButton text={keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')} label="Copy points" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {keyPoints.map((point, i) => (
              <div key={i} className="key-point anim-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <div className="key-point-dot" />
                <span style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text)' }}>
                  {point}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 3. FULL TRANSCRIPT ────────────────────────────────── */}
      <div className="card anim-fade-up delay-3" style={{ padding: '24px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px', height: '32px',
              borderRadius: '8px',
              background: 'var(--ink-3)',
              border: '1px solid var(--line-2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '15px',
            }}>≡</div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em' }}>
                Full Transcript
              </div>
              <div className="section-label">{transcript.split(/\s+/).length} words</div>
            </div>
          </div>
          <CopyButton text={transcript} label="Copy transcript" />
        </div>

        <div style={{
          background: 'var(--ink-3)',
          border: '1px solid var(--line)',
          borderRadius: '10px',
          padding: '20px',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '13px',
            lineHeight: 1.85,
            color: 'var(--text-2)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}>
            {transcriptExpanded ? transcript : transcriptPreview}
          </p>

          {/* Fade + expand toggle */}
          {transcript.length > previewLength && (
            <div style={{ marginTop: '12px', textAlign: 'center', position: 'relative' }}>
              {!transcriptExpanded && (
                <div style={{
                  position: 'absolute',
                  bottom: '100%',
                  left: 0, right: 0,
                  height: '60px',
                  background: 'linear-gradient(to bottom, transparent, var(--ink-3))',
                  pointerEvents: 'none',
                }} />
              )}
              <button
                className="btn btn-ghost"
                onClick={() => setTranscriptExpanded(v => !v)}
                style={{ fontSize: '12px', padding: '7px 16px' }}
              >
                {transcriptExpanded ? '↑ Show less' : `↓ Show full transcript (${transcript.split(/\s+/).length} words)`}
              </button>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

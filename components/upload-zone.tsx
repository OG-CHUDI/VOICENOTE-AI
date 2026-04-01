'use client';

import { useRef, useState, useCallback } from 'react';
import { SUPPORTED_FORMATS, MAX_FILE_SIZE_MB } from '@/lib/types';

interface UploadZoneProps {
  onFile: (file: File) => void;
  onError: (msg: string) => void;
  disabled?: boolean;
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const ACCEPTED_EXT = '.mp3,.wav,.ogg,.webm,.m4a,.flac,.mp4';

export default function UploadZone({ onFile, onError, disabled }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const validate = useCallback((file: File): string | null => {
    const isSupported =
      SUPPORTED_FORMATS.includes(file.type) ||
      /\.(mp3|wav|ogg|webm|m4a|flac|mp4)$/i.test(file.name);
    if (!isSupported) return `Unsupported file type "${file.type || file.name.split('.').pop()}". Please upload MP3, WAV, OGG, M4A, or FLAC.`;
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024)
      return `File too large (${formatBytes(file.size)}). Maximum size is ${MAX_FILE_SIZE_MB} MB.`;
    return null;
  }, []);

  const handleFile = useCallback((file: File) => {
    const err = validate(file);
    if (err) { onError(err); return; }
    onFile(file);
  }, [validate, onFile, onError]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  return (
    <div
      className={`upload-zone${dragging ? ' drag-over' : ''}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onDragEnter={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={(e) => { e.preventDefault(); setDragging(false); }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      style={{
        padding: '56px 32px',
        textAlign: 'center',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        userSelect: 'none',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXT}
        onChange={onInputChange}
        style={{ display: 'none' }}
        disabled={disabled}
      />

      {/* Icon */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
        <div style={{
          width: '72px', height: '72px',
          borderRadius: '20px',
          background: dragging ? 'var(--amber-dim)' : 'var(--ink-3)',
          border: `1px solid ${dragging ? 'var(--amber)' : 'var(--line-2)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.25s ease',
          fontSize: '30px',
        }}>
          {dragging ? '🎯' : '🎙️'}
        </div>
      </div>

      {/* Text */}
      <p style={{
        fontFamily: 'var(--font-display)',
        fontSize: '22px',
        color: dragging ? 'var(--amber)' : 'var(--text)',
        marginBottom: '8px',
        transition: 'color 0.2s',
      }}>
        {dragging ? 'Drop to upload' : 'Drop your audio here'}
      </p>
      <p style={{ fontSize: '14px', color: 'var(--text-2)', marginBottom: '24px' }}>
        or click to browse files
      </p>

      {/* CTA button */}
      <button
        className="btn btn-amber"
        onClick={(e) => { e.stopPropagation(); !disabled && inputRef.current?.click(); }}
        disabled={disabled}
        style={{ fontSize: '15px', padding: '12px 28px' }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 2v9M4 7l4-5 4 5M3 13h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Choose Audio File
      </button>

      {/* Supported formats */}
      <p style={{
        marginTop: '20px',
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--text-3)',
        letterSpacing: '0.04em',
      }}>
        MP3 · WAV · OGG · M4A · FLAC · WEBM &nbsp;·&nbsp; max {MAX_FILE_SIZE_MB} MB
      </p>
    </div>
  );
}

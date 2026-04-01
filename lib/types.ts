export type AppState = 'idle' | 'uploading' | 'transcribing' | 'summarizing' | 'done' | 'error';

export interface ProcessingResult {
  transcript: string;
  summary: string;
  keyPoints: string[];
}

export interface ProcessingError {
  message: string;
  code?: 'UNSUPPORTED_FILE' | 'UPLOAD_FAILED' | 'TRANSCRIPTION_FAILED' | 'SUMMARIZATION_FAILED' | 'UNKNOWN';
}

export const SUPPORTED_FORMATS = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/wave', 'audio/x-wav', 'audio/ogg', 'audio/webm', 'audio/mp4', 'audio/m4a', 'audio/flac', 'video/webm'];
export const MAX_FILE_SIZE_MB = 25;

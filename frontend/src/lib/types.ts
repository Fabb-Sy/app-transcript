export type SupportedPlatform =
  | "YouTube"
  | "TikTok"
  | "Instagram"
  | "Twitter/X"
  | "Facebook"
  | "Generic";

export interface WordData {
  word: string;
  start: number;
  end: number;
  probability: number;
}

export interface SegmentData {
  id: number;
  start: number;
  end: number;
  text: string;
  avg_logprob?: number;
  words?: WordData[];
}

export interface TranscriptionResult {
  language: string;
  language_probability: number;
  duration: number;
  text: string;
  segments: SegmentData[];
}

export type JobStatus =
  | "queued"
  | "downloading"
  | "converting"
  | "transcribing"
  | "completed"
  | "failed";

export interface TranscriptionJob {
  job_id: string;
  status: JobStatus;
  progress: number;
  title: string;
  duration: number;
  error?: string | null;
  created_at: number;
  result?: TranscriptionResult;
  output_files?: Record<string, string>;
}

export interface TranscriptionOptions {
  model: string;
  language: string;
  use_vad: boolean;
}

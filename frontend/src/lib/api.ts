import { TranscriptionJob, TranscriptionOptions } from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function submitLinkTranscription(
  url: string,
  options: TranscriptionOptions
): Promise<TranscriptionJob> {
  const response = await fetch(`${API_BASE_URL}/api/v1/transcribe/link`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
      language: options.language,
      model: options.model,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Gagal mengirim link untuk transkripsi");
  }

  return response.json();
}

export async function submitUploadTranscription(
  file: File,
  options: TranscriptionOptions
): Promise<TranscriptionJob> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("language", options.language);
  formData.append("model", options.model);

  const response = await fetch(`${API_BASE_URL}/api/v1/transcribe/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Gagal mengunggah file untuk transkripsi");
  }

  return response.json();
}

export async function getJobStatus(jobId: string): Promise<TranscriptionJob> {
  const response = await fetch(`${API_BASE_URL}/api/v1/jobs/${jobId}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Gagal mengambil status job");
  }

  return response.json();
}

export async function fetchJobsList(): Promise<TranscriptionJob[]> {
  const response = await fetch(`${API_BASE_URL}/api/v1/jobs`, {
    cache: "no-store",
  });

  if (!response.ok) {
    return [];
  }

  return response.json();
}

export async function deleteJob(jobId: string): Promise<boolean> {
  const response = await fetch(`${API_BASE_URL}/api/v1/jobs/${jobId}`, {
    method: "DELETE",
  });

  return response.ok;
}

export function getDownloadUrl(jobId: string, format: string): string {
  return `${API_BASE_URL}/api/v1/jobs/${jobId}/download/${format}`;
}

// Server-only helpers for the Importly API. Never import this from a client component.
const API = 'https://api.importly.io'

export type TranscriptSegment = { start: number; end: number; text: string }

export type TranscriptJob = {
  jobId?: string
  status: 'queued' | 'running' | 'completed' | 'failed'
  text?: string
  segments?: TranscriptSegment[]
  message?: string
  code?: string
}

// Same shape for a finished, failed or still-running job
const toJob = (data: any): TranscriptJob => ({
  jobId: data.jobId,
  status: data.status,
  text: data.result?.text,
  segments: data.result?.data?.segments,
  message: data.message,
  code: data.code,
})

const headers = () => ({
  Authorization: `Bearer ${process.env.IMPORTLY_API_KEY}`,
  'Content-Type': 'application/json',
})

const send = async (path: string, init: RequestInit) => {
  if (!process.env.IMPORTLY_API_KEY) {
    const job: TranscriptJob = { status: 'failed', message: 'This deployment has no IMPORTLY_API_KEY yet. Deploy your own copy and add your key (free to try, no card required).' }
    return { job, httpStatus: 500 }
  }
  const res = await fetch(`${API}${path}`, { ...init, headers: headers(), cache: 'no-store' })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || !body.success) {
    const job: TranscriptJob = { status: 'failed', message: body.error ?? `Request failed (${res.status})`, code: body.code }
    return { job, httpStatus: res.ok ? 502 : res.status }
  }
  return { job: toJob(body.data), httpStatus: 200 }
}

// mode auto: the video's captions, or speech-to-text when it has none.
// wait: hold the request up to 25s, so a captioned video usually comes back in one call.
// maxCostDollars: cap speech-to-text on long videos.
export const startTranscript = (url: string) =>
  send('/transcribe', {
    method: 'POST',
    body: JSON.stringify({ url, mode: 'auto', wait: 25, maxCostDollars: 0.5 }),
  })

export const getTranscript = (jobId: string) =>
  send(`/transcribe/status?id=${encodeURIComponent(jobId)}`, { method: 'GET' })

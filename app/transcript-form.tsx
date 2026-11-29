'use client'

import { useState } from 'react'

type Segment = { start: number; end: number; text: string }

type Job = {
  jobId?: string
  status: 'queued' | 'running' | 'completed' | 'failed'
  text?: string
  segments?: Segment[]
  message?: string
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

const readJob = async (res: Response): Promise<Job> => {
  const job = await res.json().catch(() => null)
  return job ?? { status: 'failed', message: `Request failed (${res.status})` }
}

export const TranscriptForm = () => {
  const [url, setUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [job, setJob] = useState<Job | null>(null)
  const [hasTimestamps, setHasTimestamps] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsLoading(true)
    setJob(null)

    let next = await readJob(
      await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      }),
    )

    // Long videos without captions take longer than the first request waits
    while ((next.status === 'queued' || next.status === 'running') && next.jobId) {
      setJob(next)
      await sleep(3000)
      next = await readJob(await fetch(`/api/transcribe/${next.jobId}`))
    }

    setJob(next)
    setIsLoading(false)
  }

  const onCopy = async () => {
    if (!job?.text) return
    await navigator.clipboard.writeText(job.text)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 1500)
  }

  const isDone = job?.status === 'completed'
  const hasError = job?.status === 'failed'

  return (
    <section className="flex flex-col gap-6">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="url" className="sr-only">
          Video or podcast link
        </label>
        <input
          id="url"
          type="url"
          required
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://www.youtube.com/watch?v=…"
          className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-base outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:focus-visible:ring-zinc-100"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-lg bg-zinc-900 px-4 py-2.5 font-medium text-white hover:bg-zinc-700 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isLoading ? 'Transcribing…' : 'Get transcript'}
        </button>
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        {isLoading && job && <p className="text-sm text-zinc-500">Still working: long videos without captions take a minute or two…</p>}

        {hasError && (
          <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {job.message ?? 'Something went wrong.'}
          </p>
        )}

        {isDone && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={hasTimestamps} onChange={(event) => setHasTimestamps(event.target.checked)} disabled={!job.segments?.length} />
                Show timestamps
              </label>
              <button type="button" onClick={onCopy} className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
                {isCopied ? 'Copied' : 'Copy text'}
              </button>
            </div>
            {hasTimestamps && job.segments?.length ? (
              <ol className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-4 text-sm leading-relaxed dark:border-zinc-800">
                {job.segments.map((segment) => (
                  <li key={`${segment.start}-${segment.end}`} className="flex gap-3">
                    <span className="shrink-0 font-mono text-zinc-500 tabular-nums">{formatTime(segment.start)}</span>
                    <span className="min-w-0">{segment.text}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="rounded-lg border border-zinc-200 p-4 text-sm leading-relaxed whitespace-pre-wrap dark:border-zinc-800">{job.text}</p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

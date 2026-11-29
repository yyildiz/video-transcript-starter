import { startTranscript } from '@/lib/importly'

export const maxDuration = 60

export async function POST(request: Request) {
  const { url } = await request.json().catch(() => ({ url: '' }))

  if (typeof url !== 'string' || !/^https?:\/\//.test(url.trim())) {
    return Response.json({ status: 'failed', message: 'Paste a full link that starts with https://' }, { status: 400 })
  }

  const { job, httpStatus } = await startTranscript(url.trim())
  return Response.json(job, { status: httpStatus })
}

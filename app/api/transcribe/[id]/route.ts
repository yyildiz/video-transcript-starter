import { getTranscript } from '@/lib/importly'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { job, httpStatus } = await getTranscript(id)
  return Response.json(job, { status: httpStatus })
}

import { TranscriptForm } from './transcript-form'

const Page = () => (
  <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-16 sm:py-24">
    <header className="flex flex-col gap-3">
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Video Transcript Starter</h1>
      <p className="text-pretty text-zinc-600 dark:text-zinc-400">
        Paste a YouTube, TikTok or podcast link. The server sends it to the Importly API and shows the
        transcript, including for videos without captions.
      </p>
    </header>
    <TranscriptForm />
    <footer className="text-sm text-zinc-500">
      Built with{' '}
      <a
        className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100"
        href="https://www.importly.io/?utm_source=vercel-template&utm_medium=template&utm_campaign=transcript-starter"
      >
        Importly
      </a>{' '}
      and Next.js.
    </footer>
  </main>
)

export default Page

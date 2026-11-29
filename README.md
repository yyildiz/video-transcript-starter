# Video Transcript Starter

Paste a YouTube, TikTok or podcast link and get the transcript, from a Next.js app you deploy on Vercel. Videos without captions are transcribed from the audio.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyyildiz%2Fvideo-transcript-starter&env=IMPORTLY_API_KEY&envDescription=Importly%20API%20key%20(free%20to%20try%2C%20no%20card%20required)&envLink=https%3A%2F%2Fwww.importly.io%2Fdashboard%2Fapi-key%3Futm_source%3Dvercel-template%26utm_medium%3Dtemplate%26utm_campaign%3Dtranscript-starter&project-name=video-transcript-starter&repository-name=video-transcript-starter)

Transcript code that works on your laptop often fails once the app runs on a server: YouTube blocks datacenter IPs, and many videos have no captions. This starter calls the [Importly](https://www.importly.io/?utm_source=vercel-template&utm_medium=template&utm_campaign=transcript-starter) API from route handlers instead, so it keeps working after you deploy.

## How it works

- `app/api/transcribe/route.ts` sends the link to Importly with `mode: "auto"` (captions, or speech-to-text when there are none) and `wait: 25`, so a captioned video usually comes back in one request.
- `app/api/transcribe/[id]/route.ts` checks a job that's still running. Long videos without captions take a minute or two.
- `app/transcript-form.tsx` is the form. It polls until the job is done, and can show timestamps.
- `lib/importly.ts` keeps the API key on the server. The browser only talks to your own routes.

## Run it locally

1. Create a key on the [Importly API key page](https://www.importly.io/dashboard/api-key?utm_source=vercel-template&utm_medium=template&utm_campaign=transcript-starter). It's free to try, no card required.
2. `cp .env.example .env.local` and paste the key.
3. `npm install && npm run dev`, then open http://localhost:3000.

Don't rename the variable to `NEXT_PUBLIC_IMPORTLY_API_KEY`: that would ship your key to the browser.

## Run it on Replit

1. Import this repo into Replit (Create App, then Import from GitHub). The `.replit` file sets the run command and port.
2. Create a key on the [Importly API key page](https://www.importly.io/dashboard/api-key?utm_source=replit&utm_medium=template&utm_campaign=transcript-starter) and add it under Tools, Secrets as `IMPORTLY_API_KEY`.
3. Press Run. To put it online, use Publish (Autoscale); the key stays a server-side secret.

## Cost

A caption transcript costs $0.003. A video without captions is transcribed at $0.01 per minute, and `maxCostDollars: 0.5` in `lib/importly.ts` caps each one. See [pricing](https://www.importly.io/pricing?utm_source=vercel-template&utm_medium=template&utm_campaign=transcript-starter).

## Next steps

- Save transcripts to your database with a webhook instead of polling: [Next.js recipe](https://www.importly.io/docs/integrations/nextjs?utm_source=vercel-template&utm_medium=template&utm_campaign=transcript-starter).
- Download the file itself (`POST /import`) or read title, duration and thumbnail (`POST /metadata/basic`): [API docs](https://www.importly.io/docs?utm_source=vercel-template&utm_medium=template&utm_campaign=transcript-starter).

## License

MIT

<div align="center">
  <img src="public/icon.svg" width="88" height="88" alt="CV Roast and Rescue logo" />
  <h1>CV Roast & Rescue</h1>
  <p><strong>Upload a CV. An AI recruiter tells you what is wrong with it, politely or not, and rewrites the weak lines.</strong></p>
  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2f9e6e" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Next.js-15-black?logo=next.js" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/Gemini-2.5-8E75B2?logo=google" alt="Gemini 2.5" />
  </p>
  <p>English | <a href="README.id.md">Bahasa Indonesia</a></p>
</div>

![Landing page](screenshots/landing.png)

Built for the **Juara Vibe Coding 2026** hackathon, for new graduates who keep getting filtered out before a person reads their CV.

## What it does

- **Three tones**: formal, friendly, or sarcastic.
- **Four reviewers**: executive, innovator, analyst, or generalist, each looking for different things.
- **Three concrete fixes** per CV, with the original line, the criticism, and a rewrite based on the STAR method.
- **ATS or creative mode**, so a designer's CV is not judged like a plain one.
- **Score history** to compare versions of your CV.
- **English and Indonesian**, light and dark.

The numbers in a suggested rewrite are examples. Replace them with your own real results.

<details>
<summary>More screenshots</summary>

![A sarcastic review with suggested rewrites](screenshots/roast.png)
![Score history](screenshots/dashboard.png)

</details>

## Run it

You need Node.js 20 or newer and a free [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/ZekkCode/JuaraVibeCoding-2026-BedahCV.git
cd JuaraVibeCoding-2026-BedahCV
npm install
cp .env.example .env.local   # then fill in GEMINI_API_KEY
npm run dev
```

Open <http://localhost:3000>.

| Variable | Needed | Meaning |
|---|---|---|
| `GEMINI_API_KEY` | Yes, unless you use Vertex AI | Google AI Studio key |
| `GOOGLE_CLOUD_PROJECT` | Optional | Google Cloud project for Vertex AI |

## How it works

```mermaid
flowchart LR
    A[CV as PDF] --> B[Next.js API route]
    B --> C{Vertex AI<br>Gemini 2.5 Pro}
    C -->|fails| D{Vertex AI<br>Gemini 2.5 Flash}
    D -->|fails| E{AI Studio<br>Gemini 2.5 Flash}
    C & D & E --> F[Structured JSON: score and three fixes]
```

The review itself is in `app/api/roast/route.ts`, including the prompts for each tone and reviewer.

Good to know before you deploy it: accounts and history are a demo, kept only in the browser's local storage, and the CV is sent to Google's Gemini API for the review.

## Contributing

Ideas and pull requests are welcome, in English or Indonesian. Good places to start: a new reviewer or tone, clearer prompts, or real accounts. Please run `npm run build` before you open a pull request.

## License

[MIT](LICENSE). Maintained by [Zakaria Mujur Prasetyo](https://github.com/ZekkCode).

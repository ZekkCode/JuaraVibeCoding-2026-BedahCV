<div align="center">
  <img src="public/icon.svg" width="100" height="100" alt="CV Roast & Rescue Logo"/>
  <h1>📄 Bedah & Solusi CV (CV Roast & Rescue)</h1>
  <p><strong>AI-Powered CV Analyzer</strong> — Upload your CV, get brutally honest feedback from an AI recruiter persona, and receive STAR-method improvement suggestions to pass ATS screening.</p>
  
  <a href="https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app" target="_blank">
    <img src="https://img.shields.io/badge/Live_Demo-cv--roast.run.app-4ade80?style=for-the-badge&logo=google-cloud" alt="Live Demo" />
  </a>
</div>

<br />

---

## 🏆 Built for #JuaraVibeCoding 2026

This project was built to compete in the **Juara Vibe Coding 2026** hackathon. It tackles the massive problem of fresh graduates and job seekers failing ATS (Applicant Tracking System) screenings due to poorly formatted CVs. 

We bring a unique solution by combining:
- **Problem (30%):** Addresses the real challenge of job seekers struggling with ATS-optimized CVs by providing actionable, metric-driven feedback.
- **Solution/UX (40%):** Engaging AI personas (Sarcastic, Formal, Friendly), STAR method conversion, and a score tracking dashboard with beautiful SVG data visualization.
- **Spark/Wow (30%):** Triple-fallback AI architecture (Gemini Pro -> Flash -> Free AI Studio) ensuring 100% uptime, bilingual support, and a highly polished glassmorphism UI.

---

## 📸 Screenshots

### 1. Landing Page
*First impression matters. Modern, responsive, with smooth scroll animations.*
![Landing Page](https://api.microlink.io/?url=https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app&screenshot=true&embed=screenshot.url)

### 2. Dashboard & Progress Tracking
*Zero-dependency SVG charts to track CV score improvements over time.*
![Dashboard](https://api.microlink.io/?url=https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app/dashboard&screenshot=true&embed=screenshot.url)

### 3. Analysis Result (The Roast)
*Detailed breakdown of issues with STAR method recommendations.*
![Roast Result](https://api.microlink.io/?url=https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app/roast&screenshot=true&embed=screenshot.url)

### 4. Authentication
*Simple, clean, and secure authentication flow.*
![Auth](https://api.microlink.io/?url=https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app/auth&screenshot=true&embed=screenshot.url)

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🤖 **AI CV Analysis** | Gemini 2.5 Pro/Flash analyzes your CV with structured JSON output |
| 🎭 **3 Personas** | Formal, Friendly, or Sarcastic — pick your feedback style |
| 👥 **4 Curators** | Executive, Innovator, Analyst, or Generalist reviewer |
| ⭐ **STAR Method** | Improvement suggestions formatted in Situation-Task-Action-Result |
| 📊 **Score Tracking** | Dashboard with SVG charts to track CV score improvement over time |
| 🔐 **Auth System** | Login/Register to save analysis history |
| 🌐 **Bilingual** | Full Indonesian & English support |
| 🌙 **Dark/Light Mode** | Theme toggle with smooth transitions |
| 📱 **Responsive** | Mobile-first design with PWA manifest |

## 🏗️ Architecture

```text
Next.js 15 (App Router)
├── Frontend: React 19 + Tailwind CSS 4 + AOS Animations
├── AI Backend: Google Gemini API (Vertex AI + AI Studio)
├── Auth: Client-side localStorage (demo-grade)
├── Deploy: Google Cloud Run (Buildpacks)
└── Triple Fallback:
    1. Vertex AI gemini-2.5-pro
    2. Vertex AI gemini-2.5-flash
    3. Google AI Studio gemini-2.5-flash (FREE)
```

## 🚀 Quick Start

```bash
# Clone & install
git clone <repo-url>
cd cv-roast-and-rescue
npm install

# Set environment variables
cp .env.example .env.local
# Edit .env.local with your keys

# Run dev server
npm run dev
```

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GOOGLE_CLOUD_PROJECT` | Yes | GCP Project ID |
| `GEMINI_API_KEY` | Recommended | Google AI Studio API key (free fallback) |

## 📜 License

MIT — Built with ❤️ by [Zakaria](https://github.com/zakariamujur6)

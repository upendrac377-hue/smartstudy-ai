# 🎓 SmartStudy AI — AI-Powered Learning Platform

> Upload your notes, generate quizzes, chat with an AI tutor, and get personalized study plans — all powered by AI.

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-smartstudy--ai--web.vercel.app-indigo?style=for-the-badge)](https://smartstudy-ai-web.vercel.app)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?logo=vercel)](https://smartstudy-ai-web.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## 🌐 Live Demo

**👉 [https://smartstudy-ai-web.vercel.app](https://smartstudy-ai-web.vercel.app)**

Click **"Try Demo Account"** on the login page to explore all features instantly — no sign-up required.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📚 **Smart Notes** | Upload PDF, DOCX, or TXT files — AI extracts key points and generates summaries |
| 🧠 **AI Quiz Generator** | Auto-generate quizzes from your notes with difficulty levels and timed sessions |
| 🃏 **3D Flashcards** | Interactive flashcards with smooth 3D flip animations and difficulty tracking |
| 💬 **AI Tutor Chat** | RAG-based chatbot that answers questions using your uploaded study materials |
| 📅 **Study Planner** | AI-generated study plans with daily tasks, deadlines, and progress tracking |
| 📊 **Analytics Dashboard** | Track quiz scores, study streaks, weak topics, and subject performance |
| 🌙 **Dark Mode** | Beautiful dark/light/system theme with smooth transitions |
| 🔐 **Authentication** | Secure login, registration, and session management |

## 🖼️ Screenshots

<details>
<summary>Click to view screenshots</summary>

### Dashboard (Light)
![Dashboard showing subject progress, quiz stats, and study streak]

### Dashboard (Dark)
![Dark mode dashboard with premium UI]

### Notes & Flashcards
![Notes grid with upload and AI-powered summaries]

### AI Tutor
![Chat interface with AI tutor answering study questions]

</details>

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 16 (App Router + SPA mode)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4
- **Charts:** Recharts
- **Icons:** Lucide React
- **Routing:** React Router DOM

### Backend (API-ready)
- **Framework:** NestJS
- **Database:** PostgreSQL + Prisma ORM
- **Cache:** Redis
- **Auth:** JWT (access + refresh tokens)
- **AI:** OpenAI-compatible API (GPT-4o, embeddings)

### Infrastructure
- **Monorepo:** Turborepo + pnpm workspaces
- **Containerization:** Docker + Docker Compose
- **CI/CD:** GitHub Actions

## 📁 Project Structure

```
smartstudy-ai/
├── apps/
│   ├── web/              # Next.js frontend
│   │   ├── app/          # Next.js App Router
│   │   └── src/
│   │       ├── components/   # UI components & layout
│   │       ├── contexts/     # Auth, Theme, Toast providers
│   │       ├── screens/      # Page components (9 screens)
│   │       ├── services/     # API client + mock data layer
│   │       ├── types/        # TypeScript interfaces
│   │       └── utils/        # Sanitization, rate limiting, helpers
│   └── api/              # NestJS backend (skeleton)
├── packages/
│   ├── database/         # Prisma schema + migrations
│   ├── ai/               # AI service abstraction
│   ├── config/           # Shared configuration
│   └── types/            # Shared TypeScript types
├── docker-compose.yml    # Development environment
└── turbo.json            # Turborepo config
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- pnpm 8+ (`npm install -g pnpm`)

### Installation

```bash
# Clone the repo
git clone https://github.com/upendrac377-hue/smartstudy-ai.git
cd smartstudy-ai

# Install dependencies
pnpm install

# Start the development server
cd apps/web
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **"Try Demo Account"** to explore.

### Environment Variables

```bash
cp .env.example .env
# Edit .env with your configuration
```

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────┐     ┌──────────────┐
│   Next.js SPA   │────▶│  NestJS API  │────▶│  PostgreSQL  │
│   (Frontend)    │     │  (Backend)   │     │  + Redis     │
└─────────────────┘     └──────┬───────┘     └──────────────┘
                               │
                        ┌──────▼───────┐
                        │  OpenAI API  │
                        │  (LLM + RAG) │
                        └──────────────┘
```

The frontend uses a **`withFallback()` pattern** — every API call tries the real backend first, then seamlessly falls back to the built-in mock data layer. This means the app works fully offline with demo data.

## 🔒 Security Features

- ✅ XSS sanitization on all user inputs
- ✅ Client-side rate limiting (login, register, profile updates)
- ✅ JWT access + refresh token architecture
- ✅ ErrorBoundary crash recovery (global + per-screen)
- ✅ No hardcoded credentials
- ✅ `.env` excluded from version control

## ♿ Accessibility

- ✅ Skip-to-content link for keyboard navigation
- ✅ ARIA landmarks (`main`, `nav`, `aside`)
- ✅ `aria-label` on all icon-only buttons
- ✅ `role="switch"` with `aria-checked` on toggles
- ✅ Keyboard support for flashcard interactions
- ✅ WCAG 2.1 AA focus indicators

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

<p align="center">
  Built with ❤️ using Next.js, TypeScript, and Tailwind CSS
</p>

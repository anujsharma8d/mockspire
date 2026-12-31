# Mockspire

> AI-powered mock interviews to help you practice, analyze, and improve your interview performance.

[![CI](https://github.com/anujsharma8d/mockspire/actions/workflows/ci.yml/badge.svg)](https://github.com/anujsharma8d/mockspire/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

Mockspire is an AI-powered interview preparation platform that simulates realistic interviews and delivers personalized feedback on your performance. It helps you practice interview questions, understand your strengths, identify areas for improvement, and build confidence before real interviews.

**Live demo:** [mockspire.vercel.app](https://mockspire.vercel.app/)

> The backend runs on a free hosting tier. If nobody has used the app for a while, the first request can take up to a minute to wake the server up. After that it responds normally.

---

## Screenshots

![Mockspire Landing Page](client/src/assets/Landing.png)

![Mockspire Dashboard](client/src/assets/MockspireDashboard.png)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [How It Works](#how-it-works)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Troubleshooting](#troubleshooting)
- [Interview Insights](#interview-insights)
- [Who Is Mockspire For?](#who-is-mockspire-for)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## Features

### AI-Powered Interviews
Generate personalized interview questions based on:
- Job role
- Interview type
- Difficulty level
- Interview language

### Realistic Interview Practice
Practice in a structured environment designed to simulate a real interview.

### Multiple Interview Languages
Practice in English, Spanish, French, German, or Brazilian Portuguese. Questions, follow-ups, speech recognition, and feedback use the language you pick. The rest of the interface stays in English.

### Speech-to-Text
Answer questions out loud. Your spoken responses are converted into text using the browser's Web Speech API.

> Speech recognition works best in Chromium-based browsers such as Chrome and Edge. Support varies in other browsers.

### Performance Analysis
Get detailed feedback after each interview, including a performance score and insights.

### Core Strengths
See the areas where you performed well.

### Focus Areas
Find out what needs improvement and what to work on next.

### Performance Tracking
Review previous interview results and track your progress over time.

### User Authentication
Secure account management with:
- Sign up and login
- Protected routes
- JWT authentication

### Responsive UI
Works across desktop, tablet, and mobile.

---

## Tech Stack

**Frontend**
- React
- React Router
- Tailwind CSS
- Lucide React
- Axios
- Web Speech API

**Backend**
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT authentication

**AI**
- Google Gemini API for question generation, answer evaluation, and feedback

---

## Architecture

```text
                    ┌───────────────────┐
                    │      React        │
                    │     Frontend      │
                    └─────────┬─────────┘
                              │
                              │ REST API
                              ▼
                    ┌───────────────────┐
                    │     Express.js    │
                    │      Backend      │
                    └───────┬─────┬─────┘
                            │     │
                ┌───────────┘     └───────────┐
                ▼                             ▼
       ┌─────────────────┐          ┌─────────────────┐
       │     MongoDB     │          │       AI        │
       │     Database    │          │     Services    │
       └─────────────────┘          └─────────────────┘
```

---

## How It Works

1. Create an account
2. Choose an interview
3. AI generates questions
4. Take the interview
5. AI analyzes your responses
6. View your results
7. Review Core Strengths and Focus Areas
8. Improve and practice again

---

## Project Structure

```text
mockspire/
├── .github/
│   ├── ISSUE_TEMPLATE/       # Bug report and feature request templates
│   └── workflows/            # CI
│
├── client/                   # React frontend
│   ├── src/
│   │   ├── api/              # API calls
│   │   ├── assets/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route-level pages
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/                   # Express backend
│   ├── controllers/          # Request handlers
│   ├── middleware/           # Auth and other middleware
│   ├── models/               # Mongoose models
│   ├── routes/               # API routes
│   ├── services/             # Business logic and AI calls
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) and npm
- A MongoDB database: [MongoDB](https://www.mongodb.com/) installed locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### Clone the Repository

```bash
git clone https://github.com/anujsharma8d/mockspire.git
cd mockspire
```

### Install Dependencies

**Frontend**
```bash
cd client
npm install
```

**Backend** (in a second terminal)
```bash
cd server
npm install
```

---

## Environment Variables

Each folder has a `.env.example` file. Copy it to `.env` and fill in your own values.

**macOS / Linux**
```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

**Windows (PowerShell)**
```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

**`client/.env`**
```env
VITE_API_URL=http://localhost:5000
```

**`server/.env`**
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

> **Never commit `.env` files or real keys to GitHub.**

---

## Running the Application

**Start the backend**
```bash
cd server
npm run dev
```
The backend runs on `http://localhost:5000`.

**Start the frontend** (in another terminal)
```bash
cd client
npm run dev
```
The frontend runs on the Vite dev server. Open the URL printed in your terminal.

## Troubleshooting

A few quick fixes for common issues when setting up or running Mockspire locally.

### MongoDB connection errors
If the backend fails to connect to MongoDB on startup:
- Make sure `MONGO_URI` in `server/.env` is set correctly and has no extra spaces or typos.
- If you're using a local MongoDB installation, verify the MongoDB service is running before starting the server.
- If you're using MongoDB Atlas, check that your current IP address is allowed in **Network Access** and that your database username and password are correct (special characters in passwords may need URL encoding).

### Missing or incorrect environment variables
If the app throws undefined variable errors or API/AI requests fail:
- Confirm you copied both example files to `.env` inside `client/` and `server/` (not in the root folder).
- Double-check that `server/.env` includes `PORT`, `MONGO_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`, and `client/.env` includes `VITE_API_URL=http://localhost:5000`.
- Restart the dev server after editing any `.env` file—Vite and Node won't pick up changes until restarted.

### Frontend can't connect to the backend
- Check that the backend is actually running on `http://localhost:5000`.
- Make sure `VITE_API_URL` in `client/.env` matches your backend URL (`http://localhost:5000` by default) with no trailing slash.

### Backend or frontend fails to start
- Verify you're running `npm run dev` from inside `server/` or `client/`, not the root directory.
- Make sure your Node.js version is up to date (`node -v`).

### Port already in use
If you see an `EADDRINUSE` error on port `5000`:
- Either stop the process already using port `5000`, or change `PORT` in `server/.env` (for example, to `5001`) and update `VITE_API_URL` in `client/.env` to match.
- On macOS/Linux, you can find what's using a port with:
  ```bash
  lsof -i :5000
  ```
- On Windows (PowerShell):
  ```powershell
  netstat -ano | findstr :5000
  ```

### Dependency installation errors
If `npm install` fails in `client/` or `server/`:
- Try deleting `node_modules` and reinstalling:
  ```bash
  rm -rf node_modules
  npm install
  ```
- On Windows (PowerShell), use:
  ```powershell
  Remove-Item -Recurse -Force node_modules
  npm install
  ```

### Vite dev server issues
- If changes aren't showing up or the dev server behaves oddly, stop it (`Ctrl+C`) and restart with `npm run dev`.
- If Vite still serves stale files or fails after pulling updates, clear its cache by deleting `client/node_modules/.vite` and restarting `npm run dev`.

---

## Interview Insights

After each interview, Mockspire gives you a performance breakdown:

| Insight | Description |
|---|---|
| Performance Score | Your overall interview performance. |
| Core Strengths | The areas where you performed strongly. |
| Focus Areas | Specific areas that need more practice. |
| Detailed Feedback | What you did well and what could be improved. |

---

## Who Is Mockspire For?

People preparing for:
- Technical interviews
- HR interviews
- Behavioral interviews
- Software engineering interviews
- Job placements
- Career transitions

---

## Roadmap

Planned improvements. Many of these are good places to contribute.

- [ ] AI voice for interview questions
- [ ] Speech analysis
- [ ] Video interview practice
- [ ] Resume-based interview generation
- [ ] More detailed performance analytics
- [ ] Personalized preparation plans
- [x] Multiple interview languages

---

## Contributing

Contributions are welcome, from bug fixes and docs to new features.

1. Read the [Contributing Guide](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).
2. Pick an issue, ideally one labeled [`good first issue`](https://github.com/anujsharma8d/mockspire/issues?q=is%3Aopen+label%3A%22good+first+issue%22), and comment on it so others know you're working on it.
3. Fork the repository, create a branch, and open a pull request.

Found a bug or have an idea? [Open an issue](https://github.com/anujsharma8d/mockspire/issues/new/choose).

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## Author

**Anuj Sharma**

Built with the MERN stack.

---

If you find Mockspire useful, consider giving the repository a ⭐.
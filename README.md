<div align="center">

# 💰 The Pocket Saver Ultimate (v2.0)

**Playful Kawaii-Themed Student Finance Manager with Dual-Engine AI (Groq & Gemini) & Local-First Security**

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Interactive-10b981?style=for-the-badge)](https://Bhanu-teja-VCE.github.io/the-pocket-saver-ultimate/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

<br/>

*Track pocket money, crush savings goals, budget with custom category mascots, and receive smart, friendly nudges from your AI Coach.*

[Live Link](https://Bhanu-teja-VCE.github.io/the-pocket-saver-ultimate/) · [Report Bug](https://github.com/Bhanu-teja-VCE/the-pocket-saver-ultimate/issues) · [Request Feature](https://github.com/Bhanu-teja-VCE/the-pocket-saver-ultimate/issues)

</div>

---

## 📋 Table of Contents

- [About The Pocket Saver Ultimate](#-about-the-pocket-saver-ultimate)
- [Key Features](#-key-features)
- [Kawaii Student Mascot Universe](#-kawaii-student-mascot-universe)
- [Technical Architecture](#-technical-architecture)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Deployment](#-deployment)
- [License](#-license)

---

## 🧠 About The Pocket Saver Ultimate

**The Pocket Saver Ultimate** is a highly engaging, gamified personal finance manager built to help college students build healthy money habits. While traditional banking apps look dry and corporate, Pocket Saver features a custom-designed, kawaii-style mascot universe that brings expenses, budgets, and milestones to life.

Behind the friendly interface lies a robust, resume-ready **React 19 + Node.js Express** architecture equipped with **dual-engine AI fallbacks (Groq Llama-3.3-70b-versatile & Google Gemini)**, natural language logging (NLP), interactive charts, and local-first data storage ensuring complete student privacy.

---

## ✨ Key Features

* 🤖 **Dual-Engine AI Coach:** A smart pocket coach trained to advise on student spending. Automatically reads your budget limits, active goals, and transactions to suggest realistic optimizations (e.g., swapping a Starbucks run for homemade brew).
* 📝 **AI Quick-Add Console:** Just type how you spent your money (e.g., *"I got a stipend of 500"* or *"Spent 180 on late-night pizza 🍕"*) and our Llama-powered NLP parses the amount, category, date, and type instantly.
* 🎙️ **Voice Logging:** Speak your expenses directly with real-time waveform visualizers and auto-commit.
* 📊 **Gamified Budgets:** Custom budget enforcers with color-changing progress bars mapping category spend limits.
* 🎯 **Milestone Savings Goals:** Set and track custom goals (e.g., "Trip to Goa" or "New Laptop") with visual progress cards and time-to-goal estimates.
* 📥 **One-Click Exports:** Instantly export all transaction records into clean **PDF statements** or structured **Excel spreadsheets (XLSX)**.
* 🔒 **Local-First Security:** All transactions, budgets, and goals remain stored securely inside your browser's local cache. No data ever leaves your device.
* 🌓 **High-Contrast Route Transitions:** Fluidly transitions from a cheerful light-themed landing page (`#FAFAF8`) into a premium, cyber dark-mode dashboard when entering the core app.

---

## 🦄 Kawaii Student Mascot Universe

Pocket Saver builds a tiny universe where cashflow categories are represented by custom-designed characters:
* ☕ **Coffee Buddy** (Coffee, drinks, and campus cafe runs)
* 🍕 **Pizza Pal** (Food, takeouts, and late-night snacks)
* 📚 **Book Buddy** (Textbooks, stationery, and courses)
* 🚌 **Bus Buddy** (Commutes, travel, and campus shuttles)
* 💰 **Savings Coin** (General cash savings)
* 🎓 **Graduation Star** (Savings goals and milestone achievements)

---

## ⚙️ Technical Architecture

### 1. Dual-Engine AI Fallback & Failure Recovery
Both the server backend and the client frontend feature automatic fallback chains:
* **LLM Engine:** Defaults to **Groq (`llama-3.3-70b-versatile`)** for lightning-fast (sub-200ms) parsing and reasoning.
* **Secondary Engine:** Automatically falls back to **Gemini (`gemini-3.5-flash`)** if Groq limits or services fail.
* **Client Fallback:** If the user doesn't have custom API keys or servers are unavailable, a smart client-side regex engine parses key items locally.

### 2. Dual-Mode Deployment Compatibility
* **Full Stack Server Mode:** Serves static files and API requests via an **Express backend** (run using `node dist/server.cjs`). Ideal for Render, Heroku, or VPS hosting.
* **Static Client-Only Mode (GitHub Pages):** If the Node.js server is absent, the client-side code automatically intercepts API calls and connects directly to the Groq/Gemini APIs using keys stored in the browser's `localStorage`.

---

## 🛠️ Tech Stack

* **Frontend:** React 19 (Context API, Hooks)
* **Backend:** Express 5 / Node.js
* **Routing:** React Router DOM v7 (HashRouter for CDN compatibility)
* **Language:** TypeScript 5 (Strict Typings)
* **Data Viz:** Recharts
* **Styling:** Tailwind CSS v4 (Animations, gradients, CSS keyframe animations)
* **Motion:** Framer Motion 12
* **Exports:** SheetJS (xlsx) & jsPDF / AutoTable
* **Compiler/Bundler:** Vite 7 & esbuild

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+)
* npm

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Bhanu-teja-VCE/the-pocket-saver-ultimate.git
   cd the-pocket-saver-ultimate
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Launch the development server:**
   ```bash
   npm run dev
   ```
   This will spin up the Express server and Vite middleware at `http://localhost:3000`.

---

## 📦 Deployment

### Deploy to GitHub Pages
The project contains a pre-configured static build pipeline. Deploy it live to your GitHub page in one command:
```bash
npm run deploy
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Developed with 💚 for student financial success by [Bhanu Teja](https://github.com/Bhanu-teja-VCE).

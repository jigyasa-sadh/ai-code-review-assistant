# AI Code Review Assistant

A full-stack AI-powered Java code review tool that combines static code analysis with Google Gemini AI suggestions, complete with review history tracking, complexity metrics, and exportable Markdown reports.

## Features
- **Java Code Submission:** Upload `.java` files or paste code snippets directly in the dashboard.
- **Static Code Analysis:** Calculates Lines of Code (LOC), Classes, Methods, Cyclomatic Complexity, Average Method Length, Maintainability Index, and flags common code smells/bug risks.
- **AI-Powered Code Review:** Integrates with Google Gemini API (with automatic model fallback) to provide formatted Markdown suggestions and refactoring advice.
- **Review History Management:** Persistent storage via Spring Data JPA & Supabase/PostgreSQL with options to view past reports or delete submissions.
- **Export & Share:** One-click **Copy** and **Download (`.md`)** options for generated analysis reports.

## Tech Stack
- **Backend:** Java, Spring Boot, Spring Data JPA, RestTemplate, PostgreSQL (Supabase)
- **Frontend:** React, Vite, Tailwind CSS, Axios, Lucide React, `react-markdown`
- **AI Integration:** Google Gemini API (`gemini-3.8-flash` / `gemini-3.5-flash-lite` fallback)

## Setup & Installation

### 1. Backend (`Spring Boot`)
1. Navigate to `backend/codereview`.
2. Configure your database connection in `src/main/resources/application.properties` (keep sensitive credentials out of version control).
3. Set the environment variable in your IDE or terminal:
   ```text
   GEMINI_API_KEY=your_gemini_api_key

### 2. Frontend (`React + Vite`)
1. Navigate to `frontend`:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
2. Open `http://localhost:5173` in your browser.
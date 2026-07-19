# CrowdPulse AI

A GenAI-powered multilingual assistant for FIFA World Cup 2026 stadium operations.

Built for the Hack2Skill "Build with AI — Virtual Prompt Wars" Challenge 4: Smart Stadiums & Tournament Operations.

## The Problem

FIFA World Cup 2026 stadiums will host massive, linguistically diverse crowds. Fans need instant answers about navigation, accessibility, transportation, and facilities, often not in English. Organizers need visibility into what fans are struggling with, in real time, so they can act before small confusions become bottlenecks.

## The Solution

CrowdPulse AI connects both sides through one shared AI system.

Fans ask questions in natural language, in any of 10 supported languages, and get accurate, grounded answers from Gemini covering navigation, accessibility, transportation, and food or facilities.

Organizers see aggregated query trends by category and language, and get AI-generated, evidence-based operational recommendations, without ever seeing individual fan queries.

## Screenshots

Fan Chat Assistant
<img width="1917" height="881" alt="brave_screenshot_localhost (7)" src="https://github.com/user-attachments/assets/8c16e4c0-43bb-4888-9ecc-cf469e552028" />

Role Selection
<img width="1905" height="886" alt="brave_screenshot_localhost (8)" src="https://github.com/user-attachments/assets/88e68be9-21ff-49e5-8847-3bddd08dbdd4" />

Organizer Operations Dashboard
<img width="1885" height="894" alt="brave_screenshot_localhost (9)" src="https://github.com/user-attachments/assets/f5283de9-0099-4a55-adc3-5774468d95af" />


## Key Features

Multilingual support across English, Hindi, Telugu, Spanish, French, Arabic, Tamil, Bengali, Portuguese, and German.

Grounded, hallucination-safe responses. The AI clearly says when information is not available instead of inventing details.

Emergency-aware. It detects genuine urgent situations like a lost child or injury and calmly redirects to real stadium staff, while still answering routine safety questions like "where are the emergency exits" factually.

Graceful scope handling. Off-topic questions are redirected helpfully instead of being flatly refused.

Zero client-side database access. All reads and writes happen server-side through Cloud Functions. Firestore is fully locked down.

Non-repetitive, natural responses generated dynamically by Gemini.

Organizer analytics with real-time metrics and AI-generated recommendations, honestly labeled as derived from fan query volume, not live sensors.

## Tech Stack

Frontend: React with Vite
Backend: Firebase Cloud Functions, Node.js
AI: Google Gemini API, gemini-3.5-flash, structured JSON outputs
Database: Firebase Firestore, server-side only
Hosting: Firebase Hosting

## Architecture

Fan Chat UI sends a question to the askGemini Cloud Function, which calls the Gemini API grounded with stadium context data. The response is sent back to the fan and the question is logged anonymously in Firestore. The Organizer Dashboard calls getMetrics and getOperationalRecommendations to show aggregated trends and AI-generated recommendations.

All organizer insights are generated from aggregated fan query data rather than direct access to individual conversations.

## Running Locally

You need Node.js, Java for the Firestore emulator, and a free Gemini API key from Google AI Studio.

1. Clone this repository
2. Run npm run install:all
3. Add your Gemini API key to functions/.env as GEMINI_API_KEY=your_key_here
4. Start the Firebase emulators with npx firebase emulators:start
5. In a separate terminal, start the frontend with npm run dev:frontend
6. Open http://localhost:5173 in your browser

## Note on Live Deployment

Live deployment to Firebase Hosting requires the Blaze pay-as-you-go plan. A known Google Cloud billing activation issue was encountered while setting this up before submission. The application is fully functional and tested locally using the steps above, and the screenshots in this README reflect real, working sessions.

## Security and Privacy

No personally identifiable information is ever collected or stored. All fan queries are anonymized before storage. The frontend has zero direct access to Firestore. All data operations happen server-side. The Gemini API key is never exposed to the client.

## Future Improvements

A drill-down view for organizers to explore category-specific query summaries while preserving the current privacy-first architecture. Expanded language coverage. Query trend visualization over time.

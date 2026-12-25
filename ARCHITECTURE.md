# Krikbuzz Live — System Architecture

## 1. Project Overview

Krikbuzz Live is an AI-powered cricket match centre built using React, Vite, Node.js, Express, Cricket Data API (CricAPI), and Google Gemini.

The application provides cricket match information, scorecards, and AI-powered cricket insights.

## 2. Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- REST API

### External APIs
- Cricket Data API (CricAPI) for cricket match information.
- Google Gemini API for AI-powered cricket analysis.

### Deployment
- Vercel for frontend and API deployment.
- Render for the standalone Express backend.

## 3. System Architecture

The application follows a client-server architecture.

1. The user interacts with the React frontend.
2. The frontend sends API requests to the backend.
3. Express processes incoming requests.
4. The backend communicates with Cricket Data API to retrieve match information.
5. Selected match information can be sent to Google Gemini for AI analysis.
6. The backend returns JSON responses to the frontend.
7. React displays the results to the user.

## 4. Main Components

### Frontend
- Displays available cricket matches.
- Allows users to select matches.
- Displays match information and scorecards.
- Provides an AI assistant interface.

### Backend
- Handles API requests.
- Integrates with external cricket data services.
- Processes AI assistant questions.
- Returns structured JSON responses.

### AI Integration
Google Gemini processes user questions using the supplied match context to generate cricket-related explanations and insights.

## 5. API Configuration

The application uses environment variables for sensitive credentials.

Required configuration:
- Cricket Data API key.
- Gemini API key.

API credentials must remain on the server and must never be committed to the public repository.

## 6. Deployment Architecture

The frontend and backend API are deployed through Vercel using the project's deployment configuration.

A standalone Express backend is also configured for Render deployment.

## 7. Current Limitations

- Match coverage depends on the Cricket Data API provider.
- Ball-by-ball commentary is not implemented.
- Fan chat is currently a local demo interface.
- Persistent chat and leaderboard storage are not implemented.
- AI responses depend on available match context and Gemini API availability.

## 8. Future Improvements

- Real-time match updates using WebSockets.
- Enhanced AI cricket analysis.
- Ball-by-ball commentary.
- Persistent database integration.
- Multi-user fan chat.
- Player statistics and performance analytics.

---

Built as an AI-powered cricket experience for cricket fans.

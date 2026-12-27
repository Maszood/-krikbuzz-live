🏗️ System Architecture

Krikbuzz Live follows a client-server architecture that integrates live cricket data with AI-powered match analysis.

Architecture Flow

        USER
          |
          v
   React + Vite Frontend
          |
          v
    Express.js Backend
          |
     +----+-----+
     |          |
     v          v
 Cricket Data   Google Gemini
 API (CricAPI)  AI API
     |          |
     v          v
 Live Matches   AI Match
 & Scorecards   Analysis
     |          |
     +-----+----+
           |
           v
    JSON Response
           |
           v
    React Dashboard
           |
           v
       USER

Core Components

* Frontend: React.js and Vite for an interactive cricket dashboard.
* Backend: Node.js and Express.js for API handling.
* Cricket Data: CricAPI provides match information and scorecards.
* AI Integration: Google Gemini generates contextual cricket analysis using supplied match data.
* Configuration: Environment variables securely manage API credentials.

Data Flow

1. The frontend requests match information from the backend.
2. The backend fetches available cricket data from CricAPI.
3. Match information is returned to the frontend.
4. Users can select a match and ask questions.
5. The backend sends the selected match context and user question to Gemini.
6. Gemini generates an AI-powered response.
7. The response is displayed on the dashboard.

Current Limitations

* Live data availability depends on the cricket API provider.
* Fan chat currently uses local demo functionality.
* Ball-by-ball live simulation and persistent storage are not implemented.

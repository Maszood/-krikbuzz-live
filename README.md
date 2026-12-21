# Krikbuzz Live — AI Cricket Match Centre

A React + Vite frontend with an Express backend. It fetches current matches and scorecards from Cricket Data API (CricAPI), and sends selected match data to Gemini for grounded analysis.

## Quick start on Mac
1. Keep this folder somewhere easy to find, such as Desktop.
2. Double-click `START-KRIKBUZZ.command`.
3. On first run, TextEdit opens `.env`. Replace the two placeholder values with your own API keys and save. Use newly generated keys; any key previously pasted into a chat should be revoked/rotated.
4. Return to Terminal and press Return. It installs dependencies and starts the app.
5. Open http://localhost:5173 if it does not open automatically.
6. Keep the Terminal window open while using the app. Press Control+C in that window to stop it.

If macOS blocks the command file, right-click it, choose Open, then confirm Open. Alternatively, open Terminal in this folder and run `bash START-KRIKBUZZ.command`.

## API keys
- Cricket Data API: https://www.cricketdata.org/
- Gemini API: https://aistudio.google.com/app/apikey

The `.env` file stays on your computer and is excluded from Git by `.gitignore`. Never paste keys into frontend source code, chat, screenshots, or GitHub.

## Included
- Current match list fetched server-side from Cricket Data API
- Match selection and scorecard endpoint
- Gemini AI assistant grounded in the selected match's supplied API data
- 60-second refresh (may use the free API quota quickly)
- Fan chat is local demo UI only; it is not a shared multi-user chat service

## Honest limitations
- Match coverage and scorecard access depend on Cricket Data's API plan and the provider's current feed.
- The app does not fabricate live matches or ball-by-ball events. Ball-by-ball commentary is not implemented in this starter.
- Verify that your free plan returns the scorecard endpoint you need. If not, the app will show the provider error.
- A public launch needs hosting, production environment variables, and persistent chat/leaderboard storage if those features are required.

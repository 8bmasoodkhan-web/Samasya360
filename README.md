# SAMASYA360 v2: campus complaint platform (shared-database prototype)

## Run it (no install needed)
1. Install Node.js 18 or newer (nodejs.org, LTS).
2. Double-click `start.bat` (Windows), or open a terminal in this folder and run:  node server.js
3. Open http://localhost:3000 . The terminal also prints a Wi-Fi address for phones.

Admin password: samasya360   (change with:  set ADMIN_PASSWORD=yourpassword  before starting)

## Optional: Gemini Vision (photo + text analysis)
    set GEMINI_API_KEY=your_key
    node server.js
Without a key the built-in keyword smart match is used.

## Change the code
    npm install
    npm run dev      (live reload on http://localhost:5173, run `node server.js` too)
    npm run build    (rebuild the website into /dist)

## Where things are
- server.js          the whole backend: API, shared database (data/db.json), image uploads, AI hook
- src/App.jsx        app shell, login, navigation
- src/pages/         Dashboard, List, Report, QR, Insights, Drawer
- src/campus.js      your campus blocks and rooms (edit these)
- src/insights.js    the rules behind hotspots and maintenance suggestions
- data/db.json       created automatically; delete it to restore the demo data

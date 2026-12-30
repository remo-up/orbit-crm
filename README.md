# Orbit · Sales pipeline

A local React and TypeScript dashboard with a Node.js API and SQLite persistence. All six sample accounts are fictional.

## Run with Node.js 24 and npm

    npm install
    npm test
    npm start

Open http://127.0.0.1:4141. Add a deal in whole rand, move it to Won, then refresh to check persistence. Search filters both the cards and their totals. The initial open pipeline is R75,800 with R32,000 won.

## Design

The server validates each write, uses parameterised statements and returns the current board. The UI derives stage totals from matching records rather than maintaining a second set of counters.

GET /deals lists records. POST accepts name and amount. PATCH accepts id and stage (0–3). These endpoints are for a local single-user demo only. No authentication or cloud sync. Use fictional records. Stop the server and remove demo.sqlite to reset.

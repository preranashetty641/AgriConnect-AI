# AgriConnect AI — project package

## Run on Windows
1. Extract this ZIP.
2. Open the extracted `AgriConnect AI` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the URL Vite prints (usually http://localhost:5173).

The app's farmer listings, dashboard crop changes, bid statuses and notification state now persist in the browser's local storage between refreshes.

## Important limitations
This is still a frontend prototype, not a production marketplace. Market insights/advisor information and buyer bids/transactions may include illustrative demo data. No real server/database, verified live mandi API, payment processing, authentication, or externally hosted AI API has been configured. Those integrations require a server, credentials/API access, and deployment/security work. Never use demo prices as real trading advice.

If installation fails, delete `node_modules` and run `npm install` again. This package intentionally excludes installed dependencies.

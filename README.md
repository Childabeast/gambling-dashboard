# Gambling Dashboard

A full-stack gambling bankroll and winnings tracker for multiple people, games, deposits, withdrawals, rewards, bonuses, and manual or Siri Shortcut entries.

The app is built as a local-first dashboard with:

- React, Vite, TypeScript, Tailwind CSS, Recharts, and Lucide React
- Node.js, Express, TypeScript, PostgreSQL, Prisma ORM, Zod, CORS, dotenv, and date-fns
- Protected write endpoints with an API key
- Shortcut-friendly `POST /api/quick-entry` for iPhone Siri Shortcuts
- Polling every 5 seconds on Dashboard and Transactions pages
- CSV export from the Transactions page

## Accounting Rules

Deposits are not gambling profit. Withdrawals are not gambling losses. Rewards redeemed are tracked separately and reduce current bankroll.

```txt
Net Gambling Profit = Sum(wins) - Sum(losses)

Current Bankroll = deposits + wins - losses - withdrawals - reward_redemptions + bonuses + adjustments

All-Time Cash Out / Withdrawn = Sum(withdrawals)

Rewards Redeemed = Sum(reward redemptions)
```

Examples:

```txt
Deposit $100
Win $50
Withdraw $80

Net Profit = +$50
Current Bankroll = $70
Withdrawn = $80
```

```txt
Deposit $100
Lose $40
Reward food $15

Net Profit = -$40
Current Bankroll = $45
Rewards Redeemed = $15
```

```txt
Win $120
Loss $40
Reward food $20

Net Profit = +$80
Current Bankroll = +$60
Rewards Redeemed = $20
```

## Folder Structure

```txt
gambling-dashboard/
  README.md
  .env.example
  package.json

  server/
    package.json
    tsconfig.json
    .env.example
    prisma/
      schema.prisma
      seed.ts
    src/
      index.ts
      app.ts
      middleware/
        requireApiKey.ts
        errorHandler.ts
      routes/
        health.routes.ts
        people.routes.ts
        games.routes.ts
        transactions.routes.ts
        stats.routes.ts
        quickEntry.routes.ts
      controllers/
        people.controller.ts
        games.controller.ts
        transactions.controller.ts
        stats.controller.ts
        quickEntry.controller.ts
      services/
        stats.service.ts
        transactions.service.ts
      lib/
        prisma.ts
        money.ts
        validation.ts

  client/
    package.json
    tsconfig.json
    vite.config.ts
    index.html
    .env.example
    src/
      main.tsx
      App.tsx
      routes/
        Dashboard.tsx
        Transactions.tsx
        People.tsx
        Games.tsx
        Settings.tsx
      components/
        layout/
        dashboard/
        transactions/
        shared/
      lib/
        api.ts
        format.ts
        constants.ts
      styles/
        globals.css
```

## Setup

### 1. Install PostgreSQL

Install PostgreSQL locally, or use Docker:

```bash
docker run --name gambling-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=gambling_dashboard \
  -p 5432:5432 \
  -d postgres:16
```

### 2. Install dependencies

From the project root:

```bash
cd server
npm install

cd ../client
npm install
```

Optional root dev script:

```bash
cd ..
npm install
npm run dev
```

### 3. Configure environment variables

Server:

```bash
cd server
cp .env.example .env
```

Client:

```bash
cd client
cp .env.example .env
```

Edit `server/.env`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/gambling_dashboard"
API_KEY="your-real-secret-key"
PORT=4000
CLIENT_URL="http://localhost:5173"
```

Edit `client/.env`:

```bash
VITE_API_URL="http://localhost:4000"
```

### 4. Run Prisma migrations and seed

```bash
cd server
npx prisma migrate dev --name init
npx prisma db seed
```

For a local reset that wipes the app tables and reloads the starter data:

```bash
cd server
npm run prisma:seed:reset
```

Do not use `prisma:seed:reset` in production.

Seed data includes:

- People: Chris, Ben, Matt
- Games: Blackjack, Machine Blackjack, Craps, Machine Craps, Slots, Poker, Roulette, Sports Betting, Baccarat, Video Poker, Keno, Rewards, Other
- April 18, 2026 starter entries for Chris and Ben, plus Chris food reward redemption

### 5. Start backend

```bash
cd server
npm run dev
```

Backend runs at:

```txt
http://localhost:4000
```

### 6. Start frontend

```bash
cd client
npm run dev
```

Frontend runs at:

```txt
http://localhost:5173
```

Open Settings in the app and paste your server `API_KEY` into the browser key field if you want to add, edit, or delete records from the UI.

## Deployment

The production-ready shape is:

```txt
https://chriswitsken.com      -> React static frontend
https://api.chriswitsken.com  -> Express API
PostgreSQL                 -> hosted production database
```

This repo includes `render.yaml` for Render Blueprint deployment.

Before deploying:

1. Push the `gambling-dashboard` folder to GitHub.
2. Create a Render Blueprint from the repo.
3. Add `chriswitsken.com` to the frontend static site after the first successful deploy.
4. Add `api.chriswitsken.com` to the backend API service after the first successful deploy.
5. Configure the DNS records Render gives you.

Backend Render service:

```txt
Root directory: server
Build command: npm ci && npx prisma generate && npm run build
Pre-deploy command: npx prisma migrate deploy
Start command: npm start
Health check: /api/health
```

Backend production environment variables:

```txt
DATABASE_URL=<Render Postgres connection string>
API_KEY=<long random secret>
CLIENT_URL=https://chriswitsken.com
NODE_ENV=production
```

Frontend Render static site:

```txt
Root directory: client
Build command: npm ci && npm run build
Publish directory: dist
```

Frontend production environment variables:

```txt
VITE_API_URL=https://api.chriswitsken.com
```

Prisma production migrations:

```bash
cd server
npx prisma migrate deploy
```

Production seed behavior:

- `npm run prisma:seed` is safe by default. It upserts people and games, and only creates starter transactions if the transaction table is empty.
- `npm run prisma:seed:reset` truncates app tables and reloads starter data. Use it locally only.

Custom domain DNS:

- Point `chriswitsken.com` at the frontend static site using Render's DNS instructions.
- Point `api.chriswitsken.com` at the API web service using Render's DNS instructions.
- Update `CLIENT_URL` to the frontend domain.
- Update `VITE_API_URL` to the API domain.
- Render provisions HTTPS after DNS verification.

## Required npm Scripts

Server:

```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "prisma:migrate": "prisma migrate dev",
    "prisma:seed": "prisma db seed",
    "prisma:studio": "prisma studio"
  }
}
```

Client:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}
```

Root optional:

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev --prefix server\" \"npm run dev --prefix client\""
  }
}
```

## API

Base route:

```txt
/api
```

Health:

```txt
GET /api/health
```

People:

```txt
GET /api/people
POST /api/people
PATCH /api/people/:id
DELETE /api/people/:id
```

Games:

```txt
GET /api/games
POST /api/games
PATCH /api/games/:id
DELETE /api/games/:id
```

Transactions:

```txt
GET /api/transactions
POST /api/transactions
PATCH /api/transactions/:id
DELETE /api/transactions/:id
```

Transaction query params:

```txt
personId
gameId
type
startDate
endDate
search
limit
offset
sortBy
sortOrder
```

Example:

```txt
GET /api/transactions?personId=1&type=win&startDate=2026-04-01&endDate=2026-04-30
```

Stats:

```txt
GET /api/stats/summary
GET /api/stats/by-person
GET /api/stats/by-game
GET /api/stats/timeline
GET /api/stats/rewards
```

Quick entry:

```txt
POST /api/quick-entry
```

## API Key Security

Write endpoints require an API key:

```txt
POST /api/transactions
PATCH /api/transactions/:id
DELETE /api/transactions/:id
POST /api/people
PATCH /api/people/:id
DELETE /api/people/:id
POST /api/games
PATCH /api/games/:id
DELETE /api/games/:id
```

Use either header:

```txt
Authorization: Bearer YOUR_SECRET_API_KEY
```

or:

```txt
x-api-key: YOUR_SECRET_API_KEY
```

The quick-entry endpoint also accepts `apiKey` inside the JSON body for Siri Shortcuts convenience.

## Example curl Tests

Health check:

```bash
curl http://localhost:4000/api/health
```

Expected:

```json
{
  "status": "ok"
}
```

Quick entry win:

```bash
curl -X POST http://localhost:4000/api/quick-entry \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-real-secret-key" \
  -d '{
    "person": "Chris",
    "game": "Machine Craps",
    "type": "win",
    "amount": 120,
    "location": "Casino",
    "note": "Won on machine craps"
  }'
```

Quick entry loss:

```bash
curl -X POST http://localhost:4000/api/quick-entry \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-real-secret-key" \
  -d '{
    "person": "Chris",
    "game": "Blackjack",
    "type": "loss",
    "amount": 40,
    "location": "Casino",
    "note": "Lost a hand"
  }'
```

Quick entry food reward:

```bash
curl -X POST http://localhost:4000/api/quick-entry \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-real-secret-key" \
  -d '{
    "person": "Chris",
    "game": "Rewards",
    "type": "reward",
    "amount": 18.50,
    "rewardType": "food",
    "location": "Casino Restaurant",
    "note": "Used rewards for dinner"
  }'
```

## Siri Shortcut POST Request Format

Endpoint

```txt
POST http://YOUR_SERVER_IP:4000/api/quick-entry
```

Example local network URL:

```txt
http://192.168.1.25:4000/api/quick-entry
```

Headers:

```txt
Content-Type: application/json
Authorization: Bearer YOUR_SECRET_API_KEY
```

Body:

```json
{
  "person": "Chris",
  "game": "Machine Craps",
  "type": "win",
  "amount": 120,
  "location": "Casino",
  "note": "Won on machine craps",
  "occurredAt": "2026-04-29T22:15:00"
}
```

Alternative body with API key inside JSON:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Machine Craps",
  "type": "win",
  "amount": 120,
  "location": "Casino",
  "note": "Won on machine craps"
}
```

The occurredAt field should be optional. If it is missing, the server should use the current date/time.

## Siri Shortcut Field Mapping

For iPhone Shortcuts, support this:

```txt
person: Text
game: Text
type: Text
amount: Number
location: Text
note: Text
rewardType: Text, optional
occurredAt: Text, optional ISO date
```

Accepted type values:

```txt
win
loss
deposit
withdrawal
reward
bonus
adjustment
```

Accepted rewardType values:

```txt
food
free_play
hotel
drink
merch
cashback
other
```

## Siri Shortcuts Setup Instructions

How to send a gambling entry from Siri Shortcuts:

1. Open the Shortcuts app on iPhone.
2. Create a new shortcut.
3. Add action: Ask for Input.
   - Ask: "What type? win, loss, deposit, withdrawal, reward"
   - Input Type: Text
4. Add action: Ask for Input.
   - Ask: "How much?"
   - Input Type: Number
5. Add action: Ask for Input.
   - Ask: "What game?"
   - Input Type: Text
6. Add action: Ask for Input.
   - Ask: "Any note?"
   - Input Type: Text
7. Add action: Dictionary.
8. Add these dictionary keys:
   - apiKey: YOUR_SECRET_API_KEY
   - person: Chris
   - game: Shortcut Input from game question
   - type: Shortcut Input from type question
   - amount: Shortcut Input from amount question
   - location: Casino
   - note: Shortcut Input from note question
   - occurredAt: Current Date formatted as ISO 8601
9. Add action: Get Contents of URL.
10. URL:
   http://YOUR_SERVER_IP:4000/api/quick-entry
11. Method:
   POST
12. Headers:
   Content-Type: application/json
13. Request Body:
   JSON
14. Use the Dictionary as the request body.
15. Optional: Show Result.

Quicker Siri phrase example:

```txt
"Hey Siri, log gambling win"
```

Shortcut flow:

```txt
Ask amount
Ask game
Send POST request
Show response message
```

## Siri Shortcut Example: “Log Gambling Win”

Shortcut name:

```txt
Log Gambling Win
```

Actions:

```txt
1. Ask for Input
   Prompt: "How much did you win?"
   Type: Number

2. Ask for Input
   Prompt: "What game?"
   Type: Text

3. Ask for Input
   Prompt: "Where?"
   Type: Text

4. Ask for Input
   Prompt: "Any note?"
   Type: Text

5. Dictionary:
   person = Chris
   game = Provided Input from game question
   type = win
   amount = Provided Input from amount question
   location = Provided Input from location question
   note = Provided Input from note question

6. Get Contents of URL:
   URL = http://YOUR_SERVER_IP:4000/api/quick-entry
   Method = POST
   Headers:
     Content-Type = application/json
     Authorization = Bearer YOUR_SECRET_API_KEY
   Request Body = JSON
   JSON Body = Dictionary

7. Show Result:
   Show the server response message.
```

## Siri Shortcut Example: “Log Gambling Loss”

Shortcut name:

```txt
Log Gambling Loss
```

Ask:

```txt
- How much did you lose?
- What game?
- Where?
- Any note?
```

Send:

```json
{
  "person": "Chris",
  "game": "[game answer]",
  "type": "loss",
  "amount": "[amount answer]",
  "location": "[location answer]",
  "note": "[note answer]"
}
```

## Siri Shortcut Example: “Log Casino Food Reward”

Shortcut name:

```txt
Log Casino Food Reward
```

Ask:

```txt
- How much was the food reward worth?
- Where?
- What did you get?
```

Send:

```json
{
  "person": "Chris",
  "game": "Rewards",
  "type": "reward",
  "amount": "[amount answer]",
  "rewardType": "food",
  "location": "[location answer]",
  "note": "[food note]"
}
```

## More Siri JSON Examples

Add a Win:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Blackjack",
  "type": "win",
  "amount": 120,
  "location": "Casino",
  "note": "Won after doubling down",
  "occurredAt": "2026-04-29T22:15:00"
}
```

Add a Loss:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Machine Craps",
  "type": "loss",
  "amount": 40,
  "location": "Casino",
  "note": "Lost on machine craps",
  "occurredAt": "2026-04-29T22:30:00"
}
```

Add a Deposit:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Other",
  "type": "deposit",
  "amount": 100,
  "location": "Bankroll",
  "note": "Added cash to bankroll",
  "occurredAt": "2026-04-29T19:00:00"
}
```

Add a Withdrawal:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Other",
  "type": "withdrawal",
  "amount": 250,
  "location": "Casino ATM",
  "note": "Cashed out after winning",
  "occurredAt": "2026-04-29T23:45:00"
}
```

Add a Food Reward:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Rewards",
  "type": "reward",
  "amount": 18.50,
  "rewardType": "food",
  "location": "Casino Restaurant",
  "note": "Used rewards for burger and fries",
  "occurredAt": "2026-04-29T21:30:00"
}
```

Add Free Play Reward:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Rewards",
  "type": "reward",
  "amount": 25,
  "rewardType": "free_play",
  "location": "Casino",
  "note": "Redeemed $25 free play",
  "occurredAt": "2026-04-29T20:00:00"
}
```

Add Bonus:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Slots",
  "type": "bonus",
  "amount": 50,
  "location": "Casino",
  "note": "Signup bonus free play",
  "occurredAt": "2026-04-29T20:10:00"
}
```

## Simpler Siri Shortcut Request

Once the project exists, the easiest shortcut format is this:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Machine Craps",
  "type": "win",
  "amount": 120,
  "location": "Casino",
  "note": "Won on machine craps"
}
```

For losses, still send the amount as positive:

```json
{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Blackjack",
  "type": "loss",
  "amount": 40,
  "location": "Casino",
  "note": "Lost buy-in"
}
```

The backend handles the math. You do not need to send `-40`.

## Quick Entry Response

Shortcut-friendly response:

```json
{
  "success": true,
  "message": "Added win of $120.00 for Chris on Machine Craps.",
  "transaction": {
    "id": 123,
    "person": "Chris",
    "game": "Machine Craps",
    "type": "win",
    "amount": 120,
    "occurredAt": "2026-04-29T22:15:00.000Z"
  },
  "summary": {
    "netProfit": 740,
    "currentBankroll": 320,
    "totalWithdrawn": 500,
    "rewardsRedeemed": 85
  }
}
```

## Frontend Notes

Dashboard:

- Summary cards for net profit, current bankroll, wins, losses, deposits, withdrawals, rewards, biggest win, biggest loss, most profitable game, and least profitable game
- Profit timeline, profit by game, profit by person, and reward breakdown charts
- Filters for person, game, start date, and end date
- Recent transactions and quick add modal

Transactions:

- Search, filters, sort controls, add/edit/delete modals, delete confirmation, mobile transaction cards, and CSV export

People:

- Add/edit/delete people, with delete blocked when transactions exist
- Per-person stats cards with bankroll, wins, losses, withdrawals, rewards, best game, and worst game

Games:

- Add/edit/delete games, with delete blocked when transactions exist
- Per-game stats cards with net profit, wins, losses, sessions, and best person

Settings:

- API endpoint and browser API key helper
- Siri Shortcuts setup guide
- JSON and curl examples
- Warning to keep API key private
- Development reset instructions

## Known Limitations

- No user login yet; API key protection is simple and intended for local/private deployments.
- The frontend stores the API key in local browser storage for convenience.
- There is no hosted deployment config yet.
- The development reset is documented instead of exposed as a public destructive API.
- Currency is fixed to USD.

## Future Upgrade Ideas

- User login
- Cloud deployment
- Photo uploads for receipts
- Casino/location analytics
- Budget limits
- Daily loss limit alerts
- Bankroll goals
- PWA mobile install
- Native iPhone shortcut templates
- Export to Excel
- Monthly reports
- Multiple bankroll wallets
- Responsible gambling reminders

## Responsible Gambling Note

This app is for tracking only. It should not encourage gambling or chasing losses. Consider adding daily or weekly loss-limit warnings and take breaks when gambling stops being recreational.

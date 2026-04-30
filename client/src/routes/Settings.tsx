import { type ComponentType, useEffect, useState } from "react";
import { KeyRound, ShieldAlert, Smartphone, Terminal } from "lucide-react";
import { apiBaseUrl, clearApiKey, getApiKeyForDisplay, saveApiKey } from "../lib/api";
import { toast } from "../lib/toast";

const quickWinJson = `{
  "person": "Chris",
  "game": "Machine Craps",
  "type": "win",
  "amount": 120,
  "location": "Casino",
  "note": "Won on machine craps",
  "occurredAt": "2026-04-29T22:15:00"
}`;

const bodyApiKeyJson = `{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Machine Craps",
  "type": "win",
  "amount": 120,
  "location": "Casino",
  "note": "Won on machine craps"
}`;

const examples = [
  {
    title: "Add a Win",
    body: `{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Blackjack",
  "type": "win",
  "amount": 120,
  "location": "Casino",
  "note": "Won after doubling down",
  "occurredAt": "2026-04-29T22:15:00"
}`
  },
  {
    title: "Add a Loss",
    body: `{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Machine Craps",
  "type": "loss",
  "amount": 40,
  "location": "Casino",
  "note": "Lost on machine craps",
  "occurredAt": "2026-04-29T22:30:00"
}`
  },
  {
    title: "Add a Deposit",
    body: `{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Other",
  "type": "deposit",
  "amount": 100,
  "location": "Bankroll",
  "note": "Added cash to bankroll",
  "occurredAt": "2026-04-29T19:00:00"
}`
  },
  {
    title: "Add a Withdrawal",
    body: `{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Other",
  "type": "withdrawal",
  "amount": 250,
  "location": "Casino ATM",
  "note": "Cashed out after winning",
  "occurredAt": "2026-04-29T23:45:00"
}`
  },
  {
    title: "Add a Food Reward",
    body: `{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Rewards",
  "type": "reward",
  "amount": 18.50,
  "rewardType": "food",
  "location": "Casino Restaurant",
  "note": "Used rewards for burger and fries",
  "occurredAt": "2026-04-29T21:30:00"
}`
  },
  {
    title: "Add Free Play Reward",
    body: `{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Rewards",
  "type": "reward",
  "amount": 25,
  "rewardType": "free_play",
  "location": "Casino",
  "note": "Redeemed $25 free play",
  "occurredAt": "2026-04-29T20:00:00"
}`
  },
  {
    title: "Add Bonus",
    body: `{
  "apiKey": "YOUR_SECRET_API_KEY",
  "person": "Chris",
  "game": "Slots",
  "type": "bonus",
  "amount": 50,
  "location": "Casino",
  "note": "Signup bonus free play",
  "occurredAt": "2026-04-29T20:10:00"
}`
  }
];

const curlExample = `curl -X POST ${apiBaseUrl}/api/quick-entry \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_SECRET_API_KEY" \\
  -d '{
    "person": "Chris",
    "game": "Machine Craps",
    "type": "win",
    "amount": 120,
    "location": "Casino",
    "note": "Won on machine craps"
  }'`;

export default function Settings() {
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    setApiKey(getApiKeyForDisplay());
  }, []);

  function save() {
    saveApiKey(apiKey);
    toast("API key saved in this browser.");
  }

  function clear() {
    clearApiKey();
    setApiKey("");
    toast("Local API key cleared.", "info");
  }

  return (
    <main className="page-shell space-y-6">
      <section className="grid gap-4 lg:grid-cols-3">
        <InfoCard
          icon={Terminal}
          title="API Endpoint"
          eyebrow="Shortcut Target"
          body={`POST ${apiBaseUrl}/api/quick-entry`}
        />
        <InfoCard
          icon={KeyRound}
          title="API Key"
          eyebrow="Keep Private"
          body="Use YOUR_SECRET_API_KEY in Shortcuts. The real value lives in server/.env."
        />
        <InfoCard
          icon={Smartphone}
          title="Phone Ready"
          eyebrow="Siri Shortcut"
          body="Send JSON from Get Contents of URL. Losses and withdrawals still use positive amounts."
        />
      </section>

      <section className="glass-card p-5">
        <div className="flex items-start gap-4">
          <span className="grid size-12 place-items-center rounded-2xl bg-casino-gold/15 text-casino-gold">
            <KeyRound />
          </span>
          <div className="flex-1">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Browser Write Access</p>
            <h2 className="font-display text-3xl font-bold">API key for manual edits</h2>
            <p className="mt-2 text-sm text-slate-400">
              The client never reads the backend `.env` file. Paste your server API key here to allow this browser to add,
              edit, or delete records. To regenerate the key, change `API_KEY` in `server/.env` and restart the backend.
            </p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <input
            className="input-field"
            type={showKey ? "text" : "password"}
            value={apiKey}
            placeholder="YOUR_SECRET_API_KEY"
            onChange={(event) => setApiKey(event.target.value)}
          />
          <button className="btn-secondary" type="button" onClick={() => setShowKey((current) => !current)}>
            {showKey ? "Hide" : "Show"}
          </button>
          <button className="btn-primary" type="button" onClick={save}>
            Save Key
          </button>
        </div>
        <button className="mt-3 text-sm font-semibold text-slate-400 hover:text-white" type="button" onClick={clear}>
          Clear local key
        </button>
      </section>

      <section className="glass-card p-5">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Siri Shortcut POST Request Format</p>
        <h2 className="font-display text-3xl font-bold">Endpoint</h2>
        <CodeBlock>{`POST http://YOUR_SERVER_IP:4000/api/quick-entry`}</CodeBlock>
        <p className="mt-4 text-sm text-slate-300">Example local network URL:</p>
        <CodeBlock>{`http://192.168.1.25:4000/api/quick-entry`}</CodeBlock>
        <p className="mt-4 text-sm text-slate-300">Headers:</p>
        <CodeBlock>{`Content-Type: application/json
Authorization: Bearer YOUR_SECRET_API_KEY`}</CodeBlock>
        <p className="mt-4 text-sm text-slate-300">Body:</p>
        <CodeBlock>{quickWinJson}</CodeBlock>
        <p className="mt-4 text-sm text-slate-300">Alternative body with API key inside JSON:</p>
        <CodeBlock>{bodyApiKeyJson}</CodeBlock>
        <p className="mt-4 text-sm text-slate-400">
          The occurredAt field should be optional. If it is missing, the server should use the current date/time.
        </p>
      </section>

      <section className="glass-card p-5">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Siri Shortcut Field Mapping</p>
        <h2 className="font-display text-3xl font-bold">Accepted values</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <CodeBlock>{`person: Text
game: Text
type: Text
amount: Number
location: Text
note: Text
rewardType: Text, optional
occurredAt: Text, optional ISO date`}</CodeBlock>
          <CodeBlock>{`Accepted type values:
win
loss
deposit
withdrawal
reward
bonus
adjustment

Accepted rewardType values:
food
free_play
hotel
drink
merch
cashback
other`}</CodeBlock>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <GuideCard
          title="How to send a gambling entry from Siri Shortcuts"
          body={`1. Open the Shortcuts app on iPhone.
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
"Hey Siri, log gambling win"

Shortcut flow:
Ask amount
Ask game
Send POST request
Show response message`}
        />
        <GuideCard
          title="Siri Shortcut Example: “Log Gambling Win”"
          body={`Shortcut name:
Log Gambling Win

Actions:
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
   Show the server response message.`}
        />
        <GuideCard
          title="Siri Shortcut Example: “Log Gambling Loss”"
          body={`Shortcut name:
Log Gambling Loss

Ask:
- How much did you lose?
- What game?
- Where?
- Any note?

Send:
{
  "person": "Chris",
  "game": "[game answer]",
  "type": "loss",
  "amount": [amount answer],
  "location": "[location answer]",
  "note": "[note answer]"
}`}
        />
        <GuideCard
          title="Siri Shortcut Example: “Log Casino Food Reward”"
          body={`Shortcut name:
Log Casino Food Reward

Ask:
- How much was the food reward worth?
- Where?
- What did you get?

Send:
{
  "person": "Chris",
  "game": "Rewards",
  "type": "reward",
  "amount": [amount answer],
  "rewardType": "food",
  "location": "[location answer]",
  "note": "[food note]"
}`}
        />
        <GuideCard title="curl Example" body={curlExample} />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        {examples.map((example) => (
          <GuideCard key={example.title} title={example.title} body={example.body} />
        ))}
      </section>

      <section className="glass-card border-red-400/20 p-5">
        <div className="flex items-start gap-4">
          <span className="grid size-12 place-items-center rounded-2xl bg-red-500/15 text-red-200">
            <ShieldAlert />
          </span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-red-200">Danger Zone</p>
            <h2 className="font-display text-3xl font-bold">Development reset</h2>
            <p className="mt-2 text-sm text-slate-400">
              Reset the local database from the server directory with `npx prisma migrate reset`. This destructive action is
              intentionally not exposed as a public production API.
            </p>
            {import.meta.env.DEV ? (
              <button className="btn-danger mt-4" type="button" onClick={() => toast("Run npx prisma migrate reset from server to reset local data.", "info")}>
                Reset Database Instructions
              </button>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}

function InfoCard({
  icon: Icon,
  eyebrow,
  title,
  body
}: {
  icon: ComponentType<{ size?: number }>;
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <article className="glass-card p-5">
      <span className="grid size-12 place-items-center rounded-2xl bg-casino-gold/15 text-casino-gold">
        <Icon size={22} />
      </span>
      <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">{eyebrow}</p>
      <h2 className="mt-1 font-display text-2xl font-bold">{title}</h2>
      <p className="mt-2 break-words text-sm text-slate-300">{body}</p>
    </article>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-2xl border border-white/10 bg-black/35 p-4 text-xs leading-6 text-slate-200">
      <code>{children}</code>
    </pre>
  );
}

function GuideCard({ title, body }: { title: string; body: string }) {
  return (
    <article className="glass-card p-5">
      <h3 className="font-display text-2xl font-bold">{title}</h3>
      <CodeBlock>{body}</CodeBlock>
    </article>
  );
}

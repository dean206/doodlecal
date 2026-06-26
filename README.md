# Meeting Poll

A lightweight Doodle-style meeting scheduler. You create a poll with time slots, share a link, participants vote, and you pick the winner — with a one-click "Add to Google Calendar" button.

## How it works

| Page | URL | Who uses it |
|------|-----|-------------|
| Create poll | `/` | You (organizer) |
| Vote | `/poll/:id` | Your invitees |
| Results | `/results/:id` | You (organizer) |

---

## Deploy to Railway (free, ~5 min)

Railway gives you a real HTTPS URL you can share with anyone.

### Step 1 — Push to GitHub

1. Create a new GitHub repository (public or private) at [github.com/new](https://github.com/new).
2. The 5 files you need are in the folder Claude saved to your computer. You have two options to get them into GitHub:

   **Option A — drag and drop (easiest):**
   Open your new empty repo on GitHub, click **"uploading an existing file"**, then drag all the files in. Make sure you also drag the `public` folder so GitHub preserves the folder structure.

   **Option B — GitHub Desktop:**
   Download [GitHub Desktop](https://desktop.github.com), clone your new repo to your computer, copy the files into the cloned folder, then commit and push.

   Either way, your repo should end up looking like this:
   ```
   server.js
   package.json
   public/
     index.html
     vote.html
     results.html
   ```

### Step 2 — Deploy on Railway

1. Go to [railway.app](https://railway.app) and sign in with GitHub.
2. Click **New Project → Deploy from GitHub repo** and select your repo.
3. Railway will detect Node.js automatically and run `npm start`.
4. Once deployed, click your project → **Settings → Networking → Generate Domain**.
5. You'll get a URL like `https://meeting-poll-production.up.railway.app` — that's your shareable base URL.

### Step 3 — Use it

1. Open `https://your-app.up.railway.app` → create a poll.
2. Copy the voting link and send it to participants.
3. Open the results link to watch votes come in live (hit Refresh).
4. Once everyone votes, click **Add winning slot to Google Calendar** on the results page.

---

## Run locally

```bash
npm install
npm start
# Opens at http://localhost:3000
```

---

## File structure

```
server.js          Express backend + SQLite API
package.json       Dependencies
public/
  index.html       Create poll form
  vote.html        Participant voting page
  results.html     Organizer results dashboard
polls.db           SQLite database (auto-created on first run)
```

## Notes

- The SQLite database (`polls.db`) is created automatically the first time the server starts.
- On Railway's free tier the database resets if the service is re-deployed. For persistence, consider upgrading to Railway's persistent volume or switching to a hosted database like [Turso](https://turso.tech) (free tier available).
- Participants can re-vote by submitting again with the same name — their previous votes are replaced.

# Bulk Email Sender — Full Stack Project

## Project Structure

```
bulk-email-final/
├── backend/     ← Original Hono + Bun backend (unchanged)
└── frontend/    ← New React + Vite frontend
```

---

## HOW TO RUN

### STEP 1 — Bun install karo (backend ke liye)

```bash
# Windows (PowerShell)
powershell -c "irm bun.sh/install.ps1 | iex"

# macOS / Linux
curl -fsSL https://bun.sh/install | bash
```

Verify: `bun --version`

---

### STEP 2 — Backend start karo

```bash
cd backend

# Dependencies install karo
bun install

# .env file banao
cp .env.example .env
# (optional) .env kholo aur apni values daalo

# Backend start karo
bun run dev
```

✅ Backend chalega: **http://localhost:3000**

---

### STEP 3 — Frontend start karo (naya terminal)

```bash
cd frontend

# Dependencies install karo
npm install

# Frontend start karo
npm run dev
```

✅ Frontend chalega: **http://localhost:5173**

---

### STEP 4 — Browser mein kholo

```
http://localhost:5173
```

1. **Register** karo — naya account banao
2. **SMTP Config** add karo (Settings page)
3. **Send Email** se campaign launch karo

---

## SMTP Setup (Gmail Example)

1. Gmail → Settings → Security → 2-Step Verification ON karo
2. App Passwords → "Mail" → Generate karo
3. Frontend mein SMTP Config page pe:
   - Host: `smtp.gmail.com`
   - Port: `587`
   - Security: `STARTTLS`
   - User: `your@gmail.com`
   - Password: generated app password
   - From Email: `your@gmail.com`

---

## Tech Stack

| Part     | Technology                    |
|----------|-------------------------------|
| Backend  | Hono + Bun + SQLite + Argon2  |
| Frontend | React 18 + Vite + TypeScript  |
| Auth     | Session tokens (HTTP cookies) |
| Email    | Nodemailer (SMTP)             |

---

## Common Errors

**"bun: command not found"**
→ Bun install karo (Step 1 dekho)

**"Cannot connect to backend"**
→ Backend chal raha hai? `cd backend && bun run dev`

**"SMTP connection failed"**
→ Gmail App Password use karo, normal password nahi

**Frontend shows blank page**
→ Backend port 3000 pe chal raha hai? Check karo

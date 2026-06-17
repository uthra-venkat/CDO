## Project Structure

```
sample/
├── main.py          # FastAPI backend
├── events.json      # Microsoft Graph calendar events
├── messages.json    # Microsoft Graph messages
├── .env             # API keys (not committed)
└── frontend/        # React + Vite frontend
    └── src/
        └── App.jsx
```

---

## Backend Setup

### 1. Create a `.env` file

```
GEMINI_API_KEY=your_key_here
```

### 2. Install Python dependencies

```bash
pip install fastapi "uvicorn[standard]" python-multipart google-genai python-dotenv
```

### 3. Start the FastAPI server

```bash
cd sample/
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

---

## Frontend Setup

### 1. Install Node modules

```bash
cd sample/frontend/
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

The UI will be available at `http://localhost:5173`.

---

## Running Both Together

Open two terminals:

**Terminal 1 — Backend**
```bash
cd sample/
uvicorn main:app --reload
```

**Terminal 2 — Frontend**
```bash
cd sample/frontend/
npm run dev
```

Then open `http://localhost:5173` in your browser.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Data source status and Gemini key check |
| GET | `/api/stats` | Counts for meetings, messages, escalations, actions, decisions |
| GET | `/api/executive` | Escalations list and today's upcoming meetings |
| GET | `/api/analysis` | Actions, decisions, and escalations extracted from data |
| GET | `/api/meetings` | All meetings with computed status (Completed / On-going / Upcoming) |
| GET | `/api/messages` | All messages |
| POST | `/api/analyze-transcript` | Upload a `.txt` or `.vtt` transcript → returns AI summary |

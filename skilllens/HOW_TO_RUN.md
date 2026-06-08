

## QUICKEST WAY (Frontend only — 3 commands)

1. Open VS Code → open the `skilllens/frontend` folder
2. Open terminal (Ctrl + `)
3. Run:

```
npm install
npm run dev
```

4. Open http://localhost:5173 in your browser
5. Paste resume text → click "Analyze Resume"

That's it! No API key, no backend, no database needed.

---

## FULL STACK (Frontend + Backend + MongoDB)

### Terminal 1 — Backend
```
cd skilllens/backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn backend_complete:app --reload --port 8000
```

### Terminal 2 — Frontend
```
cd skilllens/frontend
npm install
npm run dev
```

Open http://localhost:5173

---

## Test with the sample resume

Copy the contents of `data/sample_resume.txt` and paste into the app.

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `npm: command not found` | Install Node.js from nodejs.org |
| `python: command not found` | Install Python from python.org |
| MongoDB connection error | Use MongoDB Atlas (free) or skip backend |
| Blank skills list | Make sure resume has a SKILLS section |

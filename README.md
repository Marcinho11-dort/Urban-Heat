# Urban-Heat

An interactive environmental data application for exploring Uzbekistan's pasture conditions,
seasonal readings, rotational grazing, satellite measurements, 3D terrain and field views.

Repository: <https://github.com/Marcinho11-dort/Urban-Heat>

## Features

- National pasture atlas with seasonal condition data
- NDVI, biomass, water and soil indicators
- Rotational-grazing and livestock planning
- Side-by-side pasture comparison
- Interactive 3D terrain and 360-degree field panoramas
- Photo-based pasture analysis and a conversational field assistant
- English, Russian, Uzbek and Karakalpak interfaces

## Technology

| Area | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, MapLibre GL, Three.js |
| Backend | Python, FastAPI, pytest |
| AI and voice | Gemini, speech-to-text and text-to-speech adapters |
| Data | Local datasets plus optional satellite and environmental integrations |

## Project structure

```text
app/       React and Vite frontend
server/    FastAPI backend and data services
brief/     Product and feature documentation
handoff/   Project status and continuity notes
qa/        Acceptance criteria and verification material
research/  Data sources and research notes
```

## Run locally

### Backend

```powershell
cd server
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy ..\.env.example .env
python -m uvicorn app.main:app --reload --port 8000
```

Every API key is optional. Without a Gemini API key, the assistant runs in test-double mode.

### Frontend

```powershell
cd app
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies API requests to port `8000`.

## Checks

```powershell
cd server
.venv\Scripts\python -m pytest -q

cd ..\app
npm run lint
npm run build
```

## Deployment

The frontend and backend are deployed independently:

- Frontend: GitHub Pages through `.github/workflows/deploy-pages.yml`
- Backend: Docker-compatible host, for example Render, using `render.yaml`

See [`DEPLOY.md`](DEPLOY.md) for deployment instructions.

## Data status

The included pasture readings are demo and preview values unless a live data provider is
configured. They must not be presented as official measurements.

## License

No license has been specified. Add a license before public redistribution.

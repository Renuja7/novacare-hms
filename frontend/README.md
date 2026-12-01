# NovaCare HMS - Frontend

React 19 + Vite + Tailwind CSS v4 single-page app for NovaCare HMS.

## Run locally

```bash
cp .env.example .env.local   # Windows PowerShell: Copy-Item .env.example .env.local
npm install
npm run dev
```

Open http://localhost:5173/novacare-hms/

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Lint the code with oxlint |

## Modes

- **Real mode** (`VITE_DEMO_MODE=false`): calls the Spring Boot API at `VITE_API_BASE_URL`.
- **Demo Mode** (`VITE_DEMO_MODE=true`): a mock API in the browser (used for the GitHub Pages live demo).

See the [root README](../README.md) and [docs/PROJECT-SPEC.md](../docs/PROJECT-SPEC.md) for details.

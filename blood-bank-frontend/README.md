# Blood Bank Frontend

React and Vite frontend for the Spring Boot donor and blood stock API.

## Requirements

- Node.js and npm
- The PostgreSQL-backed backend running at `http://localhost:8080`

## Run locally

Start the backend first. From this frontend directory, run:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:8080`; this proxy is configured in `vite.config.js`.

To use a different backend base URL, define `VITE_API_BASE_URL` before starting Vite. The default is `/api`.

To start both applications from the repository root, run `Set-ExecutionPolicy -Scope Process Bypass` and then `.\start-local.ps1`. The script opens separate backend and frontend terminals and prompts for your local PostgreSQL username and password.

## Pages

- **Donor Management**: create, list, filter, update, and delete donors.
- **Blood Management**: create stock entries, list groups, update available units, and delete entries.

API requests are centralized in `src/services/api.js`. Donor requests use `/api/donors`; stock requests use `/api/blood-stock`.

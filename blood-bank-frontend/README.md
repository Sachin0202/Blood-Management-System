# BloodCare Frontend

React and Vite frontend for the Blood Bank Backend.

## Requirements

- Node.js 20.19+ or 22.12+
- The backend running at `http://localhost:8080`

## Run locally

From the project root, run `Set-ExecutionPolicy -Scope Process Bypass`, then `.\start-local.ps1` to start both the backend and frontend. It prompts for local database and administrator credentials without saving them to source files.

To run only the frontend, first start the backend, then use:

```powershell
npm install
npm run dev
```

In development, Vite proxies `/api` requests to the backend at
`http://localhost:8080`. For deployment, serve the frontend and API on the same
origin or configure the backend/reverse proxy for cross-origin requests, then set
`VITE_API_BASE_URL` if the API base path differs.

## Features

- Administrator sign-in and protected management routes
- Donor search, blood-group filtering, create, update, and delete
- Blood stock overview and unit updates
- Public blood-request submission and administrator request review

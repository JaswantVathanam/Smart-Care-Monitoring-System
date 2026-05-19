# Smart Care Monitoring System

![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-4.7+-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-4.x-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)

Smart Care Monitoring System is a professional health-monitoring dashboard built with React and TypeScript. It presents real-time patient and motion telemetry in a clean interface, combines visual trend tracking with threshold-based alerts, and bridges a serial hardware feed to the browser through a lightweight Node.js backend.

The repository is intentionally organized into two separate application surfaces:

- `SmartcareMonitor/` contains the Vite frontend and all UI, routing, and visualization code.
- `backend/` contains the Express + SerialPort service that reads device data and exposes it over HTTP.

## Highlights

- Landing page with a clear path into the live dashboard
- Route-based application shell with sidebar navigation
- Health metric cards for heart rate, SpO2, temperature, ECG, accelerometer, and gyroscope values
- Live line chart for recent telemetry trends
- Toast-driven alerts when vital signs move outside normal ranges
- Serial and browser-side data handling for connected-device workflows
- Responsive layout built from reusable UI primitives

## Technology Stack

- React 18
- TypeScript
- Vite
- React Router
- React Query
- Tailwind CSS
- Radix UI primitives
- Lucide icons
- Recharts
- Sonner
- Express
- SerialPort

## Repository Layout

```text
SmartcareMonitor/
  backend/
    package.json
    server.js
  SmartcareMonitor/
    package.json
    vite.config.ts
    src/
      App.tsx
      main.tsx
      components/
        HomePage.tsx
        SensorDashboard.tsx
        layout/
          AppLayout.tsx
          AppSidebar.tsx
        ui/
          ...
      hooks/
        use-serial-connection.ts
        use-mock-serial.ts
      pages/
        Dashboard.tsx
        NotFound.tsx
```

## Application Flow

### Frontend

The frontend routes are defined in [src/App.tsx](src/App.tsx).

- `/` renders the marketing-style entry page in [src/components/HomePage.tsx](src/components/HomePage.tsx)
- `/dashboard` renders the monitoring experience inside [src/components/layout/AppLayout.tsx](src/components/layout/AppLayout.tsx)
- Any unknown route falls back to [src/pages/NotFound.tsx](src/pages/NotFound.tsx)

The dashboard in [src/pages/Dashboard.tsx](src/pages/Dashboard.tsx) polls the backend once per second, updates trend data, and raises notifications when readings exceed configured thresholds.

### Backend

The backend in [backend/server.js](backend/server.js) opens a serial connection, parses newline-delimited JSON messages, stores the latest payload, and exposes it through:

- `GET /sensor-data`

By default, it targets:

- Port: `COM3`
- Baud rate: `115200`

If your hardware uses a different port, update [backend/server.js](backend/server.js).

## Requirements

- Node.js 18 or newer
- npm
- A serial device or simulator that emits JSON on newline boundaries if you want live data

## Installation

Install dependencies for both application surfaces:

```bash
cd backend
npm install

cd ../SmartcareMonitor
npm install
```

## Local Development

Start the backend first:

```bash
cd backend
npm start
```

Then start the frontend in a separate terminal:

```bash
cd SmartcareMonitor
npm run dev
```

Open the local Vite URL shown in the terminal and navigate to the dashboard.

## Available Scripts

### Frontend

From `SmartcareMonitor/`:

- `npm run dev` - start the Vite development server
- `npm run build` - create an optimized production build
- `npm run preview` - preview the production build locally

### Backend

From `backend/`:

- `npm start` - launch the serial-to-HTTP bridge

## Data Contract

The dashboard expects JSON shaped like this:

```json
{
  "accelerometer": { "x": 0, "y": 0, "z": 0 },
  "gyroscope": { "x": 0, "y": 0, "z": 0 },
  "heartRate": 78,
  "spo2": 98,
  "temperatureC": 36.8,
  "temperatureF": 98.2,
  "ECG_signal": 512,
  "ECG_leads": "Connected",
  "BPM": 80,
  "presence": true,
  "message": "optional status message"
}
```

## Implementation Notes

- [src/hooks/use-serial-connection.ts](src/hooks/use-serial-connection.ts) contains the browser serial connection hook.
- [src/hooks/use-mock-serial.ts](src/hooks/use-mock-serial.ts) provides a mock data source for development and fallback scenarios.
- [src/components/SensorDashboard.tsx](src/components/SensorDashboard.tsx) is preserved in the repository as part of the original structure.
- The current backend CORS configuration is intentionally permissive to simplify local development.

## License

No license has been specified yet.
# Smart Care Monitoring System

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-4.7+-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-4.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)

![Smart Care Monitoring System Banner](SmartcareMonitor/public/banner.png)

Smart Care Monitoring System is a full-stack health monitoring project designed to visualize live patient telemetry from a serial-connected device and present it in a polished, route-based web dashboard. The solution combines a React + TypeScript frontend with a small Node.js backend that bridges serial sensor data into HTTP for the browser.

The repository preserves the original two-part structure:

- `SmartcareMonitor/` contains the Vite frontend, UI components, routing, hooks, and visual dashboards.
- `backend/` contains the Express and SerialPort service that reads sensor data and exposes it to the frontend.

## What The Project Does

- Displays a landing page with a clear entry point into the dashboard
- Renders live metrics for heart rate, SpO2, temperature, ECG, accelerometer, and gyroscope data
- Shows a trend chart for recent readings
- Triggers alerts when values move outside normal thresholds
- Supports direct serial hardware integration for ESP32, Arduino, or similar devices
- Uses reusable UI primitives to keep the interface consistent and maintainable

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

## Project Layout

```text
SmartcareMonitor/
  README.md
  backend/
    package.json
    server.js
  SmartcareMonitor/
    README.md
    package.json
    vite.config.ts
    public/
      banner.png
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

## How It Works

### Frontend

The frontend routes are defined in [SmartcareMonitor/src/App.tsx](SmartcareMonitor/src/App.tsx).

- `/` renders the home page
- `/dashboard` renders the monitoring dashboard inside the application layout
- Unknown routes fall back to the not-found page

The dashboard page polls `http://localhost:3000/sensor-data` and updates the metrics, charts, and alerts in real time.

### Backend

The backend in [backend/server.js](backend/server.js) opens the serial port, parses newline-delimited JSON, stores the latest sensor payload, and exposes it through:

- `GET /sensor-data`

By default, it targets:

- Port: `COM3`
- Baud rate: `115200`

If your hardware uses a different port, update [backend/server.js](backend/server.js).

## Setup

Install dependencies for each project area:

```bash
cd backend
npm install

cd ../SmartcareMonitor
npm install
```

Start the backend first:

```bash
cd backend
npm start
```

Then start the frontend in another terminal:

```bash
cd SmartcareMonitor
npm run dev
```

## Scripts

### Frontend

- `npm run dev` - start the Vite development server
- `npm run build` - create a production build
- `npm run preview` - preview the production build locally

### Backend

- `npm start` - start the serial-to-HTTP bridge

## Data Contract

The dashboard expects JSON like this:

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

## Visual Banner

A project banner is included at [SmartcareMonitor/public/banner.png](SmartcareMonitor/public/banner.png) and can be used at the top of the frontend README or any project page.

## Notes

- [SmartcareMonitor/src/components/SensorDashboard.tsx](SmartcareMonitor/src/components/SensorDashboard.tsx) is preserved as part of the original code structure.
- [SmartcareMonitor/src/pages/Dashboard.tsx](SmartcareMonitor/src/pages/Dashboard.tsx) contains the active dashboard implementation.
- The backend CORS configuration is intentionally permissive for local development.

## License

No license has been specified yet.

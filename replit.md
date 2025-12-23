# Posture Coach

AI-powered posture monitoring that runs 100% locally in your browser. Get real-time alerts when you slouch - no data leaves your device.

## Overview

Posture Coach is a privacy-focused web application that uses your webcam and AI to monitor your posture while working at a computer. It detects slouching, hunching, and other poor posture habits, and plays audio alerts to remind you to sit up straight.

### Key Features

- **100% Local Processing**: All AI processing happens in your browser using TensorFlow.js. No data is sent to any server.
- **Real-time Posture Detection**: Uses MoveNet pose detection to analyze your posture in real-time
- **Smart Edge Case Handling**: Detects and ignores stretching, reaching for items, and when you leave the room
- **Escalating Alerts**: Audio tones that increase in volume the longer poor posture persists
- **Device Optimization**: Automatically detects your device capabilities and adjusts performance settings
- **Calibration System**: Personalized baseline posture calibration for accurate detection
- **Session Statistics**: Track your posture quality over time with detailed metrics

## Tech Stack

- **Frontend**: React, TypeScript, TailwindCSS, shadcn/ui
- **AI/ML**: TensorFlow.js, MoveNet pose detection model
- **Audio**: Web Audio API for alert sounds
- **Storage**: LocalStorage for settings and session persistence
- **Build**: Vite, Express.js server

## Project Structure

```
client/src/
├── components/          # React components
│   ├── ui/             # shadcn/ui components
│   ├── camera-feed.tsx # Camera video display with overlay
│   ├── posture-score.tsx # Circular posture score display
│   ├── control-panel.tsx # Start/stop, sensitivity controls
│   ├── statistics-cards.tsx # Session metrics cards
│   ├── calibration-wizard.tsx # Calibration modal
│   └── ...
├── lib/
│   ├── pose-detection.ts # TensorFlow.js pose detection engine
│   ├── alert-system.ts  # Web Audio alert management
│   ├── device-detection.ts # Device capability detection
│   └── storage.ts       # LocalStorage persistence
├── pages/
│   └── dashboard.tsx    # Main application page
└── App.tsx              # Root app with routing

shared/
└── schema.ts           # TypeScript types and Zod schemas

server/
├── routes.ts           # API routes (minimal, app is client-side)
├── storage.ts          # Server storage interface
└── index.ts            # Express server entry
```

## How It Works

1. **Camera Access**: User grants camera permission and the video feed is displayed
2. **Model Loading**: TensorFlow.js loads the MoveNet model locally
3. **Calibration**: User sits in good posture and the app captures their baseline
4. **Monitoring**: Real-time pose detection analyzes posture on each frame
5. **Alerts**: When poor posture is detected for a configurable duration, alerts play
6. **Edge Cases**: Stretching, reaching, and absence are detected to prevent false positives

## Running the App

The app runs with `npm run dev` which starts the Vite development server on port 5000.

## Privacy

- All pose detection runs in the browser using WebGL acceleration
- No video, images, or pose data is ever sent to any server
- Settings are stored in browser's LocalStorage only
- Can be used with the internet completely disabled after initial load

## Device Compatibility

The app automatically detects device capabilities and adjusts:
- **Desktop/High-end**: Full model, 1080p, 30 FPS
- **Laptop/Medium**: Lightning model, 480p, 20 FPS
- **Mobile/Tablet**: Lightning model, 360p, 15 FPS
- **Raspberry Pi/Low-end**: Lightning model, 240p, 10 FPS

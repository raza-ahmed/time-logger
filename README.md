# Time Logger

A minimal, offline-first time tracking app for Android built with React Native and Expo. Set a weekly hour goal, log daily work hours, and visualize your performance across weeks, months, and years — all stored locally on your device.

## Screenshots

> Add screenshots here after first run.

## Features

- **Weekly goal** — Set a target number of hours per week
- **Daily logging** — Log hours for today or any of the past 7 days, with an optional note
- **Dashboard** — Circular progress ring showing current week vs goal, always visible
- **Auto-reset** — Weekly progress resets every Monday automatically
- **Stats** — Bar charts for monthly (week-by-week) and yearly (month-by-month) views
- **Offline** — All data stored locally using AsyncStorage, no account or internet required

## Tech Stack

| Layer | Library |
|---|---|
| Framework | [Expo](https://expo.dev) SDK 51 / React Native 0.74 |
| Navigation | [@react-navigation/bottom-tabs](https://reactnavigation.org) v6 |
| Storage | [@react-native-async-storage/async-storage](https://github.com/react-native-async-storage/async-storage) |
| Charts | [react-native-chart-kit](https://github.com/indiespirit/react-native-chart-kit) + react-native-svg |
| Date utils | [date-fns](https://date-fns.org) v3 |
| Language | TypeScript |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18+
- [Expo Go](https://expo.dev/go) app installed on your Android device

### Installation

```bash
git clone https://github.com/your-username/time-logger.git
cd time-logger
npm install
```

### Run on Android

```bash
npm run android
```

Scan the QR code with the **Expo Go** app on your phone.

### Run in Android Emulator

Make sure Android Studio and an AVD are set up, then:

```bash
npm run android
```

## Building a Standalone APK

Use [EAS Build](https://docs.expo.dev/build/introduction/) (Expo's cloud build service — free tier available):

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

The resulting `.apk` can be installed directly on any Android device.

## Project Structure

```
time-logger/
├── App.tsx                        # Root — tab navigator setup
├── src/
│   ├── types/
│   │   └── index.ts               # Shared TypeScript types
│   ├── utils/
│   │   ├── storage.ts             # AsyncStorage read/write helpers
│   │   └── dateUtils.ts           # Week/month/year bucketing logic
│   ├── components/
│   │   ├── WeeklyProgressRing.tsx # SVG circular progress indicator
│   │   └── StatCard.tsx           # Summary stat card component
│   └── screens/
│       ├── HomeScreen.tsx         # Dashboard with weekly ring
│       ├── LogScreen.tsx          # Daily hour entry
│       ├── StatsScreen.tsx        # Monthly and yearly bar charts
│       └── GoalScreen.tsx         # Weekly goal configuration
├── app.json                       # Expo config
├── babel.config.js
├── tsconfig.json
└── package.json
```

## Data Storage

Data is stored locally in two AsyncStorage keys:

| Key | Value |
|---|---|
| `@time_logger:goal` | `{ hours: number, updatedAt: string }` |
| `@time_logger:logs` | `Array<{ id, date, hours, note?, createdAt }>` |

One log entry per day. Logging the same date again overwrites the previous entry.

## License

MIT

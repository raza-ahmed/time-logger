# Developer Documentation

A guide for contributors and developers who want to understand, extend, or modify the Time Logger codebase.

---

## Prerequisites

- Node.js 18+
- npm 9+
- Expo CLI (`npm install -g expo-cli`) — optional, `npx` works too
- Android Studio with an AVD, **or** a physical Android device with [Expo Go](https://expo.dev/go) installed

---

## Setup

```bash
git clone https://github.com/your-username/time-logger.git
cd time-logger
npm install
npm start          # starts Expo dev server
```

Press `a` in the terminal to open on an Android emulator, or scan the QR code with Expo Go on a physical device.

---

## Project Structure

```
time-logger/
├── App.tsx                        # Entry point — wires up navigation
├── app.json                       # Expo project config (name, package ID, icons)
├── babel.config.js                # Expo Babel preset
├── tsconfig.json                  # TypeScript config (strict mode, extends expo base)
├── package.json
└── src/
    ├── types/
    │   └── index.ts               # All shared TypeScript interfaces and nav types
    ├── utils/
    │   ├── storage.ts             # AsyncStorage abstraction layer
    │   └── dateUtils.ts           # Date math — bucketing, formatting, ranges
    ├── components/
    │   ├── WeeklyProgressRing.tsx # SVG ring showing current/goal hours
    │   └── StatCard.tsx           # Reusable summary card (value + label)
    └── screens/
        ├── HomeScreen.tsx         # Dashboard tab
        ├── LogScreen.tsx          # Log hours tab
        ├── StatsScreen.tsx        # Monthly / yearly stats tab
        └── GoalScreen.tsx         # Weekly goal configuration tab
```

---

## Architecture

### Navigation

`App.tsx` creates a single **bottom tab navigator** with four tabs using `@react-navigation/bottom-tabs`. Each tab maps directly to one screen component. There is no stack navigator — all navigation is flat.

Passing data between tabs (e.g. Home → Log with a pre-selected date) is done via tab navigation params:

```ts
navigation.navigate('Log', { date: '2024-06-10' });
```

The `RootTabParamList` type in `src/types/index.ts` defines the param shape for every tab.

### Data Layer

All persistence goes through `src/utils/storage.ts`. It wraps AsyncStorage with two keys:

| Key | Shape |
|---|---|
| `@time_logger:goal` | `WeeklyGoal` — `{ hours: number, updatedAt: string }` |
| `@time_logger:logs` | `TimeLog[]` — array of daily log entries |

**One log per day** — `upsertLog` finds an existing entry by `date` (YYYY-MM-DD) and replaces it, or appends if none exists.

No global state manager (no Redux, no Context). Each screen fetches its own data on focus using `useFocusEffect` from React Navigation, which re-runs every time the tab becomes active.

### Date Logic

`src/utils/dateUtils.ts` contains all date math. Key functions:

| Function | Purpose |
|---|---|
| `getWeekDates(date?)` | Returns the 7 date strings (Mon–Sun) for the week containing `date` |
| `getLast7Days()` | Returns the past 7 days including today, used by the Log tab date picker |
| `getMonthlyWeekBuckets(year, month)` | Splits a month into W1–W5 buckets for the Stats chart |
| `getYearMonthBuckets(year)` | Returns 12 month buckets (Jan–Dec) for the yearly Stats chart |
| `sumLogsInInterval(logs, start, end)` | Sums hours for logs falling within a date range |

All weeks start on **Monday** (`weekStartsOn: 1` throughout).

### Screens

#### HomeScreen

- Calls `getGoal()` and `getLogs()` in parallel on focus
- Computes `weekHours` by filtering logs against `getWeekDates()` for the current week
- Passes `weekHours` and `goalHours` to `WeeklyProgressRing`
- Tapping a day row navigates to `Log` tab with `{ date }` param

#### LogScreen

- Reads `route.params?.date` on focus to pre-select a date (falls back to today)
- `upsertLog` is called on save — same date always overwrites
- Hours adjust in **0.5-hour increments**, clamped to `[0.5, 24]`

#### StatsScreen

- Local state tracks `viewMode` (`monthly` | `yearly`) and `currentDate`
- Chart data is derived inline by calling `getMonthlyWeekBuckets` or `getYearMonthBuckets` then mapping through `sumLogsInInterval`
- `BarChart` from `react-native-chart-kit` renders the result; empty state is shown when `totalHours === 0`
- Prev/next navigation calls `subMonths`/`addMonths` or `subYears`/`addYears` from date-fns

#### GoalScreen

- Reads and writes only `@time_logger:goal`
- Save is disabled when `targetHours` matches the already-saved goal value

---

## Key Dependencies

| Package | Why |
|---|---|
| `expo ~51` | Managed workflow, bundler, dev tools |
| `@react-navigation/bottom-tabs ^6` | Tab navigation |
| `@react-native-async-storage/async-storage 1.23.1` | Local persistence |
| `react-native-chart-kit ^6.12` | Bar charts in StatsScreen |
| `react-native-svg 15.2` | Required peer dep for chart-kit; also used by WeeklyProgressRing |
| `date-fns ^3.6` | All date arithmetic — no moment.js |
| `@expo/vector-icons` | Ionicons (bundled with Expo, no install needed) |

---

## Adding a New Screen

1. Create `src/screens/YourScreen.tsx`
2. Add the route name and params to `RootTabParamList` in `src/types/index.ts`
3. Import the screen in `App.tsx` and add a `<Tab.Screen>` entry
4. Add an icon entry to the `TAB_ICONS` map in `App.tsx`

---

## Adding a New Persisted Field

1. Update the relevant interface in `src/types/index.ts`
2. Update the read/write functions in `src/utils/storage.ts`
3. If the shape of stored data changes, add a migration in `getLogs()` or `getGoal()` to handle old data gracefully (AsyncStorage has no schema, so existing devices will have the old shape)

---

## Building for Production

Uses [EAS Build](https://docs.expo.dev/build/introduction/):

```bash
npm install -g eas-cli
eas login
eas build:configure      # creates eas.json on first run
eas build --platform android --profile preview   # unsigned APK
eas build --platform android --profile production # signed AAB for Play Store
```

Before building, make sure `app.json` has a unique `android.package` value.

---

## Conventions

- **No global state** — screens own their data, fetched on focus
- **No comments on obvious code** — only add a comment when the *why* is non-obvious
- **Styles at the bottom** of each file in a single `StyleSheet.create` block
- **Dark theme tokens** used throughout — if adding new colors, pick from the existing palette:

  | Token | Hex | Usage |
  |---|---|---|
  | Background | `#0A0A14` | Screen background |
  | Surface | `#0F0F1F` | Cards and input areas |
  | Border | `#1E2030` | Card borders |
  | Primary | `#1FD55A` | Active states, buttons |
  | Primary dim | `#0D3D22` | Chip backgrounds |
  | Primary light | `#4ADE80` | Active text on dim bg |
  | Success | `#10B981` | Goal reached state |
  | Warning | `#F59E0B` | Best stat highlight |
  | Text primary | `#FFFFFF` | Headings, values, key numbers |
  | Text secondary | `#F1F1F1` | Body text, day names |
  | Text tertiary | `#ADADAD` | Supporting labels, units, captions |
  | Text tertiary 2 | `#707070` | Dimmed / inactive text, placeholders |
  | Danger | `#EF4444` | Delete actions |

# TutorHub

TutorHub is a campus peer-tutoring app where a USTP student can find a tutoring session, book it, check in at the room, and get a reminder.

> IT 313 – Mobile Programming · Performance Innovative Task · Villanueva Campus
> Built with **Expo (SDK 58) + TypeScript** and **React Navigation 7**. It does not use Expo Router.

## Screenshots

| Login | Sessions | Session details |
|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Sessions](docs/screenshots/sessions.png) | ![Details](docs/screenshots/details.png) |

| Book session | My Bookings | Profile |
|---|---|---|
| ![Book](docs/screenshots/book.png) | ![Bookings](docs/screenshots/bookings.png) | ![Profile](docs/screenshots/profile.png) |

## Features (from the student's point of view)

- **Account.** Register with your email and a password of at least 6 characters, with a confirm field. You stay signed in after you close the app, and Log out is on the Profile tab.
- **Browse sessions.** Every session card shows the subject's initial in a colored circle, the category and schedule, and a short description. Pull down to refresh the list.
- **Search and filter.** Type a subject or a tutor name (letter case does not matter) and tap a category chip. The two work together, and **Clear** resets both. Your filter is still there when you reopen the app.
- **Book a session.** The booking form asks for a 10-digit student ID and a topic of at least 5 characters, and shows any error under its field. The Bookings tab badge, the card's **Booked** badge and My Bookings update right away.
- **Schedule conflict check.** If the new session overlaps one you already booked, the form names that session and its time, and the button changes to **Book anyway**. Conflicting sessions get a red **Conflict** label on the list.
- **Check in.** At the room, tap **Check in**. TutorHub reads your location and accepts the check-in only within **200 m** of the room. Otherwise it tells you how far away you are. A successful check-in shows a **Checked in** badge.
- **Remind me.** This schedules a local notification that names the subject and room. For testing it fires after 5 seconds. Tap again to cancel it.
- **Cancel booking.** Cancelling asks you to confirm first.
- **Profile photo.** Choose a photo from your library or take one with the camera, cropped square. The photo stays after a restart. If the camera permission is blocked, the app offers **Open Settings**.

## Tools and what each one does

| Tool | Job in TutorHub |
|---|---|
| Expo + TypeScript (strict) | Project, dev server, Expo Go, native modules, type safety (no `any`) |
| React Navigation 7 (native stack + bottom tabs) | Screens, the modal booking form, the tabs and the tab badge |
| Zustand (+ `persist`) | Client state: the search text and category, the profile photo and the reminder ids |
| TanStack Query | Server state: loads and caches sessions and bookings, and runs the book, cancel and check-in mutations |
| Supabase (Postgres + Auth) | Database, Row Level Security, sign up, log in and log out |
| AsyncStorage | Device storage for the Supabase session and the persisted Zustand stores |
| expo-image-picker | Profile photo from the library or the camera |
| expo-location | Current position for the 200 m check-in |
| expo-notifications | Local "Remind me" notification |
| Jest + jest-expo + React Native Testing Library | Unit, component and screen tests |
| EAS Build | Builds the installable Android preview APK |
| GitHub Actions | Runs the type check and the tests on every push |

## Navigation structure

```
RootNavigator (follows the Supabase session through useAuth)
├── SplashScreen                 while the saved session is restored
├── AuthStack                    signed out
│   ├── Login
│   └── Register
└── AppStack                     signed in
    ├── Tabs (bottom tabs)
    │   ├── Sessions
    │   ├── MyBookings           badge = number of bookings (hidden at 0)
    │   └── Profile
    ├── SessionDetails           { sessionId: number }   title = subject
    └── BookSession (modal)      { sessionId: number }
```

Route params carry only the id. Each screen looks up the session from the TanStack Query cache. The app never navigates between the Auth stack and the App stack by hand. When the session changes, `RootNavigator` re-renders and shows the other stack. The ParamLists are in `src/navigation/types.ts`.

## Where state lives and why

| State | Where | Why |
|---|---|---|
| Sessions, bookings | **TanStack Query** (`['sessions']`, `['bookings', userId]`) | This is server data. It needs caching, loading and error states, refetching and invalidation after a mutation. |
| Signed-in session | **AuthContext** (`useAuth`) | Many screens and the navigator need it. Supabase owns it, and the context only shares it. |
| Search text, category | **Zustand** `useFilterStore` (persisted as `tutorhub:filter:v1`) | UI state shared by the search box, the chips and Clear. Components read it with selectors. |
| Profile photo | **Zustand** `useProfileStore` (`tutorhub:profile:v1`) | Stored on the device only and survives a restart |
| Reminder ids | **Zustand** `useReminderStore` (`tutorhub:reminders:v1`) | So that a second tap can cancel the right notification |
| Form inputs and errors | Local `useState` | Only that screen uses them |

## Project structure

```
App.tsx                 Providers (ErrorBoundary, QueryClientProvider, AuthProvider) + RootNavigator only
src/
  components/           SessionCard, FilterChip, FormField, PrimaryButton, StatusView, ErrorBoundary
  screens/              Sessions, SessionDetails, BookSession, MyBookings, Profile, Login, Register, Splash
  navigation/           RootNavigator, AuthStack, AppTabs, types.ts
  context/              AuthContext.tsx
  store/                useFilterStore, useProfileStore, useReminderStore
  services/             supabase, sessionsApi, bookingsApi, authApi, device, queryClient
  hooks/                useSessions, useBookings (+ book/cancel/check-in), useAuthActions, useReminder
  utils/                filterSessions, hasConflict, distance, groupByDay, time, validation, errors
  types/                tutoring.ts
  __tests__/            unit, component and screen tests
supabase/schema.sql     Tables, RLS policies and starter data
```

Screens never call Supabase. A **service** talks to Supabase and throws on an error, a **hook** wraps it with TanStack Query, and the **screen** only renders.

## Innovation

### F21 – Schedule conflict rule

`hasConflict(candidate, bookedSessions)` in `src/utils/hasConflict.ts` returns the **first** booked session that conflicts, or `null`.

Two sessions conflict when they are on the **same day** and `candidate.start < other.end && candidate.end > other.start`. Sessions that only touch (13:00–14:30 and 14:30–16:00) do **not** conflict, because the comparison is strict. Times are compared as minutes since midnight.

The check appears in two places:
- **Booking form:** an amber warning names the other session and its time, and the button reads **Book anyway**.
- **Sessions list:** a red **Conflict** label on every unbooked session that overlaps one of your bookings.

Try it: book **Data Structures** (Mon 3:00–4:30 PM), then open **Calculus 1** (Mon 3:30–5:00 PM).

### F22 – My own enhancements

1. **My Bookings grouped by weekday.** My Bookings is a `SectionList` with a section for each day (Monday → Saturday), and each day sorted by start time. A student's week reads like a timetable. The pure function `groupByDay` in `src/utils/groupByDay.ts` does the grouping.
2. **Continuous integration.** `.github/workflows/ci.yml` runs `npx tsc --noEmit` and `npm test` on every push and pull request, so a broken commit shows up right away on GitHub.

## How to run

1. **Supabase:** create a free project. Open **SQL Editor**, paste all of `supabase/schema.sql` and run it. Change the `lat`/`lng` values to places near you first, so you can test the check-in.
   For quick testing, turn off **Authentication → Sign In / Providers → Email → Confirm email**, so a new account signs in at once.
2. **App:**
   ```bash
   npm install
   cp .env.example .env      # then paste your Project URL and anon/publishable key
   npx expo start            # scan the QR code with Expo Go
   ```
3. **Demo account:** `demo@tutorhub.app` / `tutor123` (create it once with Register).

Only the **public** anon key goes in `.env`. The `service_role` key must never be in the app or in git.

## Tests

```bash
npm test           # 19 tests: filterSessions, hasConflict, distanceM, SessionCard, SessionsScreen
npx tsc --noEmit   # type check, no errors
```

- Unit tests: `filterSessions`, `hasConflict` (overlap, touching times, different days, empty list) and `distanceM`.
- Component tests: `SessionCard` (content, Booked badge, Conflict label, onPress with the id).
- Screen test: `SessionsScreen` with a mocked `sessionsApi`. It shows the data, then the error view with Retry.

## Performance and resilience

- `SessionCard` is wrapped in `React.memo` and receives a stable `onPress` from `useCallback(sessionId => …)`.
- The filtered list is computed with `useMemo`, and `renderItem` is a `useCallback`.
- `ErrorBoundary` wraps the whole app and shows a fallback with **Try again**.

## Debugging story (reproduce, locate, explain, fix)

**Bug: the Sessions screen test crashed before it could run.**

1. **Reproduce.** `npm test` showed 4 suites passing and `SessionsScreen.test.tsx` failing with
   `Cannot find module 'expo-asset' from 'node_modules/expo-font/build/FontLoader.js'`.
2. **Locate.** The require stack went `SessionsScreen.tsx → @expo/vector-icons → expo-font → expo-asset`. The search icon in the Sessions screen imports `Ionicons`. The SessionCard tests passed because the card has no icon.
3. **Explain.** `@expo/vector-icons` loads its fonts through `expo-font`, which needs `expo-asset`. Both are *peer* dependencies, so `npm` never installed them. Jest resolves modules strictly, so it failed at once. On a phone the same import would have failed as soon as the screen loaded.
4. **Fix.** `npx expo install expo-font expo-asset` installed the versions that match SDK 58 and added their config plugins. All 19 tests pass, and `npx expo-doctor` reports 20/20 checks.

A second, smaller problem came next. The first screen test **timed out** at Jest's 5-second default, because the first render loads React Navigation and the icon set. I raised `testTimeout` to 20 seconds in the Jest config and set `gcTime: Infinity` in the test's QueryClient, so no cache timer keeps Jest running after the tests.

## Build (EAS)

```bash
npm install --global eas-cli
eas login
eas init                                         # links the project to your Expo account
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value https://xxxx.supabase.co --visibility plaintext
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <anon key> --visibility plaintext
eas build --platform android --profile preview
```

Profiles in `eas.json`: `development` (dev client), `preview` (installable **APK**) and `production` (AAB).

**Preview build:** _paste your EAS build link here_

Android package: `com.pacana.tutorhub` · Permissions: camera, location while in use, and notifications. Microphone and background location are blocked.

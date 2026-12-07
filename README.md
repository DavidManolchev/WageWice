# WageWise – Personal Finance Tracker

A React Native (Expo) app for people paid by the hour. Log your pay together with the **hours and days you worked, paid time off and unpaid time off**, record **expenses by category** (rent, bills, groceries…), remember **where you paid** using your location, and protect the app with **fingerprint / Face ID**.

## 📦 Download the APK

**➡️ [Download WageWise APK](https://expo.dev/accounts/davidmanolchev/projects/wagewise/builds/109510f6-936b-419f-be9b-d9b9ecb4c096)**

> Built with EAS Build (`preview` profile). Install it on an Android device and allow installs from unknown sources if asked.

---

## Features

- Register, log in, log out – session is kept in the device keychain (SecureStore) so you stay signed in after restarting the app
- Income entries with hourly rate, hours worked, days worked, paid and unpaid leave – pay is calculated automatically (or entered manually)
- Expense entries with 9 categories, date, recurring flag and an optional note
- 📍 "Use my current location" fills in where a payment was made; open it later in Google / Apple Maps
- 🔒 Optional biometric unlock (fingerprint / Face ID), switched on in **Settings**
- Monthly overview: balance, income vs. expenses, hours & leave stats, average pay per hour, spending by category
- Full CRUD against a REST API (MockAPI), pull-to-refresh, loading / error / empty states
- Currency preference (EUR, BGN, USD)

## Tech stack

| Area | Library |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, TypeScript |
| Navigation | React Navigation 7 (native stack + bottom tabs) |
| Backend | [MockAPI](https://mockapi.io) REST resources (`users`, `transactions`) |
| Secure storage | `expo-secure-store` (session, biometric setting) |
| Preferences | `@react-native-async-storage/async-storage` (currency only) |
| Native features | `expo-location`, `expo-local-authentication` |
| Inputs | `@react-native-community/datetimepicker`, `Switch`, custom stepper & category picker |
| Hashing | `expo-crypto` (SHA-256 password hashes) |

## Getting started

### 1. Prerequisites

- Node.js **22.13+** or **24 LTS**
- The **Expo Go** app (SDK 58) on your phone, or an Android emulator / iOS simulator
- A free [MockAPI](https://mockapi.io) account

### 2. Create the backend (MockAPI)

1. Create a new project in MockAPI.
2. Add a resource named **`users`** (fields are created automatically when the app posts data; you can delete the generated sample fields except `id`).
3. Add a resource named **`transactions`** the same way.
4. Copy the project endpoint, e.g. `https://6751abcd1234.mockapi.io/api/v1`.

### 3. Configure and run

```bash
git clone https://github.com/DavidManolchev/WageWice.git
cd WageWise
npm install
npx expo install --fix      # aligns native package versions with the installed Expo SDK
cp .env.example .env        # on Windows: copy .env.example .env
```

Open `.env` and paste your endpoint:

```env
EXPO_PUBLIC_API_URL=https://YOUR_PROJECT_ID.mockapi.io/api/v1
```

Start the dev server and scan the QR code with Expo Go:

```bash
npx expo start
```

> Restart with `npx expo start -c` after changing `.env`.

### 4. Build the APK

```bash
npm install -g eas-cli
eas login
# put your MockAPI URL in eas.json → build.preview.env.EXPO_PUBLIC_API_URL
eas build -p android --profile preview
```

When the build finishes, copy the link from the EAS dashboard into the **Download the APK** section above.

## Project structure

```text
src/
  api/          REST client, auth and transactions requests
  components/   reusable UI (Button, TextField, Stepper, CategoryPicker, ...)
  constants/    categories, currencies
  context/      AuthContext (session + biometric lock), PreferencesContext
  hooks/        useForm, useTransactions, useMoney
  navigation/   root, auth stack, app stack, bottom tabs, route types
  screens/      auth, dashboard, transactions, settings, lock, splash
  services/     secure session storage, location, biometrics
  theme/        colors, spacing, typography
  utils/        validation rules, formatting, pay calculation, monthly stats
```

---

# Functional Guide

## 1. Project Overview

**Application Name:** WageWise

**Application Category / Topic:** Finance – Personal Finance Tracker

**Main Purpose:**
WageWise helps hourly and shift workers understand their money. Every pay entry stores the hours and days worked together with paid and unpaid time off, so the user can see not only how much they earned but how much they earned *per hour*. Expenses are logged by category and, optionally, by the place where the payment was made, and the monthly overview shows where the money goes.

## 2. User Access & Permissions

### Guest (Not Authenticated)

- **Login** screen – email + password
- **Register** screen – name, email, password, confirm password
- No financial data or internal screens are reachable.

### Authenticated User

- **Main sections / tabs:** Overview (dashboard), Transactions, Settings
- **Details screens:** Transaction Details (single income/expense), Category Details (all expenses of one category in a month)
- **Create / Edit / Delete actions:**
  - Create income or expense (Transaction Form, create mode)
  - Edit any entry (Transaction Form, edit mode)
  - Delete an entry from its details screen (with confirmation)

## 3. Authentication & Session Handling

### Authentication Flow

1. **App start:** a splash screen is shown while `AuthContext` reads the saved session from `expo-secure-store`.
2. **Status check:** if a valid session (`token` + `user`) exists, the user is considered logged in. If the biometric lock is enabled, a lock screen covers the app until fingerprint / Face ID succeeds.
3. **Login / Register:** the app queries MockAPI (`GET /users?email=`) and compares a SHA-256 hash of the password, or creates a new user (`POST /users`). On success a random session token is generated, the session is saved in SecureStore and the root navigator switches to the main app.
4. **Logout:** the session and the biometric setting are deleted from SecureStore, state is cleared and the root navigator shows the auth screens again.

### Session Persistence

- The session `{ token, user }` is stored with **expo-secure-store** (Android Keystore / iOS Keychain) – not in AsyncStorage.
- On every launch `AuthContext` restores it before any screen is rendered, so the user is logged in automatically.

## 4. Navigation Structure

### Root Navigation Logic

`RootNavigator` renders **AuthNavigator** (Login, Register) when there is no user and **AppNavigator** when a user is signed in. Internal screens are not registered at all for guests, so they cannot be reached without a session. A biometric `LockScreen` overlays the app when the lock is active.

### Main Navigation

A **Bottom Tab Navigator** with 3 tabs: **Overview**, **Transactions**, **Settings**.

### Nested Navigation

Yes. The tabs are nested inside a **Native Stack Navigator** (`AppNavigator`), which also contains:

- `TransactionDetails` (dynamic – receives `id`)
- `TransactionForm` (dynamic – receives `{ mode: 'create', type }` or `{ mode: 'edit', id }`, shown as a modal)
- `CategoryDetails` (dynamic – receives `category` and `month`)

The auth flow is a separate Native Stack.

## 5. List → Details Flow

### List / Overview Screen

- **Transactions** tab shows all incomes and expenses of the user (newest first) with icon, title, date, category/place or hours, and a coloured amount.
- The user can filter **All / Income / Expenses**, pull down to refresh, and tap an item to open it.
- The **Overview** tab shows a category breakdown; tapping a category opens Category Details.

### Details Screen

- Navigation is triggered with `navigation.navigate('TransactionDetails', { id })`.
- The **transaction id** is passed via route params; the details screen fetches the entry with `GET /transactions/:id`.
- `CategoryDetails` receives `{ category, month }` via route params.

## 6. Data Source & Backend

### Backend Type

- **Simulated backend – MockAPI** (REST). Two resources: `users` and `transactions`. Data persists in the MockAPI project.

## 7. Data Operations (CRUD)

### Read (GET)

- `GET /transactions?userId=` – Transactions list, Overview and Category Details (reloaded on screen focus and with pull-to-refresh)
- `GET /transactions/:id` – Transaction Details and the edit form

### Create (POST)

- The user taps **+ Income** or **+ Expense**, fills in the form and saves → `POST /transactions`.
- Registration creates a user with `POST /users`.

### Update / Delete (Mutation)

- **Update:** "Edit" on the details screen opens the pre-filled form → `PUT /transactions/:id`.
- **Delete:** "Delete" on the details screen asks for confirmation → `DELETE /transactions/:id`.
- After a change the app navigates back and the list / details / overview screens re-fetch on focus, so the UI always shows server data. Loading spinners and error messages with "Try again" are shown during requests.

## 8. Forms & Validation

### Forms Used

## 9. List all forms in the application:

1. **Login** – email, password
2. **Register** – name, email, password, confirm password
3. **Transaction form (income)** – title, pay date, "calculate from hourly rate" switch, hourly rate *or* amount received, hours worked, days worked, paid time off, unpaid time off, note
4. **Transaction form (expense)** – title, date, amount, category, place (+ current location), monthly recurring switch, note
5. **Settings** – currency selector, biometric unlock switch

Input types beyond text: **DateTimePicker**, **Switch**, custom **Stepper** (− / +), custom **Category picker**, **Segmented control**.

### Validation Rules

Custom validation (`src/utils/validation.ts` + `useForm` hook):

- **Email:** required + valid email format
- **Name:** required, 2–40 characters
- **Password (multiple rules):** required + minimum 6 characters + must contain a number
- **Confirm password:** required + must match password
- **Title:** required, 3–40 characters
- **Amount (multiple rules):** required, number greater than 0, at most 2 decimals, not more than 1,000,000 (accepts `12,50` or `12.50`)
- **Hourly rate:** required when pay is calculated, > 0, max 2 decimals, up to 1000
- **Hours worked:** required, 0–744, max 1 decimal, no more than 24 h per worked day, pay must be > 0
- **Days worked + paid + unpaid leave:** together at most 31
- **Category:** required for expenses

Errors appear under each field after it loses focus or when the user tries to save. Forms use `KeyboardAvoidingView` + `ScrollView` so the keyboard never hides the active input; screens respect the safe area and the status bar is configured.

## 10. Native Device Features

### Used Native Feature(s)

- **Location** (`expo-location`)
- **Biometrics** (`expo-local-authentication`)

### Usage Description

- **Location – where:** expense form, "📍 Use my current location". **What it does:** asks for permission, reads the GPS position and reverse-geocodes it into a place name (e.g. "Kaufland, Stara Zagora"). Coordinates are saved with the expense; the details screen shows them and opens the place in Google / Apple Maps.
- **Biometrics – where:** Settings → Security → "Unlock with fingerprint / Face ID". **What it does:** it is optional; turning it on requires a successful scan. When enabled, the app is locked on start (and after more than 1 minute in the background) until the user passes the fingerprint / face check, with a fallback to log in with the password.

## 11. Typical User Flow

1. The user registers and lands on the empty Overview.
2. They tap **+ Income**, enter "November salary", hourly rate 8.50, 160 hours, 20 days worked, 2 days paid leave, 1 day unpaid – the pay is calculated live and saved.
3. They add expenses: rent, bills and groceries; for groceries they tap **Use my current location** to save the shop.
4. On **Overview** they see the balance, hours, leave days, average pay per hour and spending by category; tapping "Groceries" shows every grocery payment that month.
5. In **Transactions** they open an entry, edit its amount or delete it.
6. In **Settings** they turn on fingerprint unlock and pick their currency; the next time the app opens it asks for the fingerprint.

## 12. Error & Edge Case Handling

- **Authentication errors:** wrong email/password and duplicate email show a clear message above the button; inputs are validated before any request is sent.
- **Network or data errors:** requests time out after 15 s; failures show an error screen with **Try again**, or a small banner if old data is still on screen. Save / delete failures show an alert and keep the form data.
- **Empty or missing data states:** empty lists and months show a friendly message with buttons to add an entry; a missing API URL produces an explicit configuration message; denied location permission or disabled GPS shows an explanation and the place can still be typed manually; devices without biometrics show why the option is unavailable.

# Firebase Cloud Setup — DADAGIRI Unlimited Season Online

The app supports **two seamless sync modes**:
1. **Local Studio Mode (Zero Config):** Works out-of-the-box without any `.env.local` keys. Uses `BroadcastChannel` + `localStorage` so you can open the Host Portal in one browser tab and up to 6 Participants in other tabs (or use the Host's "Add Test Contestant" button).
2. **Firebase Cloud Live Mode:** Connects **Cloud Firestore**, **Realtime Database**, and **Anonymous/Email Auth** for multi-device remote play.

## Step-by-Step Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Enable **Authentication** -> Sign-in method -> enable **Anonymous** (and optionally **Email/Password**).
3. Enable **Cloud Firestore** -> Create database (Production or Test mode).
4. Enable **Realtime Database** -> Create database (for sub-50ms buzzer locks & timers).
5. In Project Settings -> Your Apps -> Web (`</>`), copy the config values into `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```
6. Restart the Next.js dev server (`npm run dev`). The header badge will automatically switch from **Local Studio Mode** to **Firebase Cloud Live**.

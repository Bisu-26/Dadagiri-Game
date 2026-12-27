import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getFirestore, Firestore } from "firebase/firestore";
import { getDatabase, Database } from "firebase/database";
import { getAuth, Auth, signInAnonymously } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      !firebaseConfig.apiKey.includes("your_api_key") &&
      !firebaseConfig.projectId.includes("your_project_id")
  );
}

let app: FirebaseApp | null = null;
let firestore: Firestore | null = null;
let rtdb: Database | null = null;
let auth: Auth | null = null;

export function getFirebaseClients(): {
  app: FirebaseApp;
  db: Firestore;
  rtdb: Database | null;
  auth: Auth;
} | null {
  if (!isFirebaseConfigured()) return null;

  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    firestore = getFirestore(app);
    auth = getAuth(app);
    if (firebaseConfig.databaseURL) {
      rtdb = getDatabase(app);
    }
  }

  return {
    app: app!,
    db: firestore!,
    rtdb,
    auth: auth!,
  };
}

export async function ensureAnonymousAuth(): Promise<string | null> {
  const clients = getFirebaseClients();
  if (!clients) return null;

  if (clients.auth.currentUser) {
    return clients.auth.currentUser.uid;
  }

  try {
    const cred = await signInAnonymously(clients.auth);
    return cred.user.uid;
  } catch {
    return null;
  }
}

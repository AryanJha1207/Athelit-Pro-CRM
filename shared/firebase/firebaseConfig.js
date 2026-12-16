/**
 * Shared Firebase configuration loader (environment-based).
 *
 * Both apps/factory and apps/customer read these Vite environment variables
 * to connect to the single shared AthleitPRO Firebase project.
 *
 * Never commit real API keys or service account credentials.
 * Authentication and Firestore operations are intentionally not initialized yet.
 */

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

export function assertFirebaseConfigured() {
  if (!isFirebaseConfigured()) {
    throw new Error(
      'Firebase environment variables are not configured. Copy .env.example to .env.local and fill in VITE_FIREBASE_* values.'
    );
  }
  return firebaseConfig;
}

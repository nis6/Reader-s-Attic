/**
 * Optional cloud sync with Firebase (Google sign-in + Firestore).
 *
 * The SDK is loaded lazily, only when the site is configured for it, so the attic stays fast
 * and keeps working fully offline / local-only when the VITE_FIREBASE_* variables are not set.
 */
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const cloudEnabled = Boolean(config.apiKey && config.projectId && config.authDomain);

let loading;

/** Resolves to { auth, db, authApi, fs } or null when cloud sync isn't configured. */
export function loadFirebase() {
  if (!cloudEnabled) return Promise.resolve(null);
  loading ??= Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/firestore")]).then(
    ([appApi, authApi, fs]) => {
      const app = appApi.initializeApp(config);
      return { auth: authApi.getAuth(app), db: fs.getFirestore(app), authApi, fs };
    },
  );
  return loading;
}

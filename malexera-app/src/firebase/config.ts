import AsyncStorage from "@react-native-async-storage/async-storage";
import { type FirebaseApp, getApps, initializeApp } from "firebase/app";
// @ts-expect-error - firebase's published types for "firebase/auth" don't declare the
// React Native subpath export, even though it exists at runtime (resolved via Metro's
// "react-native" package-export condition). See firebase/firebase-js-sdk#2732.
import { type Auth, getAuth, getReactNativePersistence, initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app: FirebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

let auth: Auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  // Fast Refresh re-runs this module without re-registering the app; fall back to the existing instance.
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);

export default app;

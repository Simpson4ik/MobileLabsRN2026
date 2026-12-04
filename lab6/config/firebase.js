import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  connectAuthEmulator,
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const useEmulators = process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATORS === "true";

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

function createAuth(app) {
  if (Platform.OS === "web") {
    return getAuth(app);
  }
  try {
    // Сесія зберігається в AsyncStorage і переживає перезапуск застосунку
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    // Fast Refresh: auth уже ініціалізовано для цього app
    return getAuth(app);
  }
}

function createFirebase() {
  if (!isFirebaseConfigured) {
    return { app: null, auth: null, db: null };
  }

  const isFirstInit = getApps().length === 0;
  const app = isFirstInit ? initializeApp(firebaseConfig) : getApp();
  const auth = createAuth(app);
  const db = getFirestore(app);

  if (useEmulators && isFirstInit) {
    // Android-емулятор бачить комп'ютер за адресою 10.0.2.2
    const host = Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1";
    connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, host, 8080);
  }

  return { app, auth, db };
}

export const { app, auth, db } = createFirebase();

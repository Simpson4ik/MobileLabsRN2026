import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";

import { auth, db } from "@/config/firebase";

export const USERS_COLLECTION = "users";

function appError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

// Клієнтська перевірка: працювати можна лише з документом users/{uid} поточного користувача.
// Сервер додатково перевіряє те саме у firestore.rules.
function ownDocRef(uid) {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) {
    throw appError("app/not-authenticated", "User is not signed in");
  }
  if (uid !== currentUid) {
    throw appError("app/uid-mismatch", "Access to another user's document is not allowed");
  }
  return doc(db, USERS_COLLECTION, uid);
}

export function emptyProfile(email) {
  return { email, name: "", age: null, city: "" };
}

export function isProfileFilled(profile) {
  return Boolean(profile?.name && profile?.age && profile?.city);
}

// setDoc — створення документа одразу після реєстрації
export async function createUserProfile(user) {
  const profile = emptyProfile(user.email);
  await setDoc(ownDocRef(user.uid), {
    ...profile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return profile;
}

// getDoc — читання власного профілю
export async function getUserProfile(uid) {
  const snapshot = await getDoc(ownDocRef(uid));
  return snapshot.exists() ? snapshot.data() : null;
}

// updateDoc — зміна полів; якщо документа ще немає (старий акаунт) — створюємо через setDoc
export async function saveUserProfile(uid, email, { name, age, city }) {
  const ref = ownDocRef(uid);
  const data = { email, name, age, city, updatedAt: serverTimestamp() };
  try {
    await updateDoc(ref, data);
  } catch (error) {
    if (error.code !== "not-found") throw error;
    await setDoc(ref, { ...data, createdAt: serverTimestamp() });
  }
}

// deleteDoc — видалення документа разом з акаунтом
export async function deleteUserProfile(uid) {
  await deleteDoc(ownDocRef(uid));
}

import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";

import { auth } from "@/config/firebase";
import {
  createUserProfile,
  deleteUserProfile,
  emptyProfile,
  getUserProfile,
  saveUserProfile,
} from "@/services/userService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(null);

  const loadProfile = async (firebaseUser) => {
    setProfileLoading(true);
    setProfileError(null);
    try {
      const data = await getUserProfile(firebaseUser.uid);
      setProfile(data ?? emptyProfile(firebaseUser.email));
    } catch (error) {
      setProfileError(error);
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    // Перший виклик приходить після відновлення сесії з AsyncStorage
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setInitializing(false);
      if (firebaseUser) {
        loadProfile(firebaseUser);
      } else {
        setProfile(null);
        setProfileError(null);
      }
    });
    return unsubscribe;
  }, []);

  const register = async (email, password) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const created = await createUserProfile(credential.user);
    setProfile(created);
    return credential.user;
  };

  const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);

  const logout = () => signOut(auth);

  const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

  const updateProfile = async (values) => {
    await saveUserProfile(user.uid, user.email, values);
    setProfile((prev) => ({ ...prev, ...values }));
  };

  const deleteAccount = async (password) => {
    const currentUser = auth.currentUser;
    // Повторна автентифікація: Firebase вимагає «свіжий» вхід для видалення акаунта
    const credential = EmailAuthProvider.credential(currentUser.email, password);
    await reauthenticateWithCredential(currentUser, credential);
    // Спочатку документ (поки є права за правилами), потім сам акаунт
    await deleteUserProfile(currentUser.uid);
    await deleteUser(currentUser);
  };

  const value = {
    user,
    initializing,
    profile,
    profileLoading,
    profileError,
    reloadProfile: () => user && loadProfile(user),
    register,
    login,
    logout,
    resetPassword,
    updateProfile,
    deleteAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
} from "firebase/auth";

import { auth } from "./firebase";

export async function registerUser(email: string, password: string) {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  return userCredential.user;
}

export async function loginUser(email: string, password: string) {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return userCredential.user;
}

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();

  const userCredential = await signInWithPopup(auth, provider);

  return userCredential.user;
}

export async function requestEmailVerification() {
  if (!auth.currentUser) throw new Error("Sign in first");
  await sendEmailVerification(auth.currentUser);
}

export async function logoutUser() {
  await signOut(auth);
}
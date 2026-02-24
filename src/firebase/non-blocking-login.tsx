'use client';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
} from 'firebase/auth';

/** 
 * Initiate anonymous sign-in (non-blocking). 
 */
export function initiateAnonymousSignIn(authInstance: Auth, onError?: (error: any) => void): void {
  signInAnonymously(authInstance).catch(onError);
}

/** 
 * Initiate email/password sign-up (non-blocking). 
 * Note: Error handling is crucial here for things like 'email-already-in-use'.
 */
export function initiateEmailSignUp(
  authInstance: Auth, 
  email: string, 
  password: string,
  onError?: (error: any) => void
): void {
  createUserWithEmailAndPassword(authInstance, email, password).catch(onError);
}

/** 
 * Initiate email/password sign-in (non-blocking). 
 * Note: Error handling is crucial here for things like 'wrong-password'.
 */
export function initiateEmailSignIn(
  authInstance: Auth, 
  email: string, 
  password: string,
  onError?: (error: any) => void
): void {
  signInWithEmailAndPassword(authInstance, email, password).catch(onError);
}

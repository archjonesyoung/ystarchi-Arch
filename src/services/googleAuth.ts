import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase app safely
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// Provider with requested calendar scopes
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/calendar.events');
provider.addScope('https://www.googleapis.com/auth/calendar.readonly');
provider.setCustomParameters({
  prompt: 'select_account'
});

// In-memory token management
let isSigningIn = false;
let cachedAccessToken: string | null = null;
let cachedUser: User | null = null;

// 授權白名單檢查：僅允許事務所帳號 (ystarchi) 與建築師帳號 (archjonesyoung)
export const isAuthorizedGoogleAccount = (email: string | null | undefined): boolean => {
  if (!email) return false;
  const lower = email.toLowerCase();
  return lower.includes('ystarchi') || lower.includes('archjonesyoung');
};

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user && !isAuthorizedGoogleAccount(user.email)) {
      console.warn(`[Auth] 非授權帳號 (${user.email})，自動登出中...`);
      await signOut(auth);
      cachedAccessToken = null;
      cachedUser = null;
      if (onAuthFailure) onAuthFailure();
      return;
    }

    cachedUser = user;
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // User is logged into Firebase Auth session but token was reset or page reloaded
        // Token will be acquired upon user prompt or sign-in click
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    
    // 檢查登入者的 Email 是否在事務所授權白名單內
    if (!isAuthorizedGoogleAccount(result.user.email)) {
      await signOut(auth);
      cachedAccessToken = null;
      cachedUser = null;
      throw new Error(`非事務所授權帳號（登入信箱：${result.user.email || '未知'}）。\n系統僅限事務所帳號 (ystarchi) 與建築師帳號 (archjonesyoung) 存取。`);
    }

    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('未取得 Google OAuth 存取權杖 (Access Token)');
    }

    cachedAccessToken = credential.accessToken;
    cachedUser = result.user;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Google Sign In Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const getCachedUser = (): User | null => {
  return cachedUser;
};

export const logoutGoogle = async () => {
  await signOut(auth);
  cachedAccessToken = null;
  cachedUser = null;
};


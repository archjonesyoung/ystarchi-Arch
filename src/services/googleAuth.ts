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

// Provider with requested full calendar scopes
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/calendar');
provider.addScope('https://www.googleapis.com/auth/calendar.events');
provider.addScope('https://www.googleapis.com/auth/calendar.readonly');
provider.setCustomParameters({
  prompt: 'consent',
  access_type: 'offline'
});

const TOKEN_KEY = 'yang_arch_google_access_token';

// In-memory token cache
let isSigningIn = false;
let cachedAccessToken: string | null = (() => {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
})();
let cachedUser: User | null = null;

// 授權白名單檢查：僅允許事務所帳號 (ystarchi) 與建築師帳號 (archjonesyoung)
export const isAuthorizedGoogleAccount = (email: string | null | undefined): boolean => {
  if (!email) return false;
  const lower = email.toLowerCase();
  return lower.includes('ystarchi') || lower.includes('archjonesyoung');
};

export const initAuth = (
  onAuthSuccess?: (user: User, token?: string) => void,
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
      const storedToken =
        cachedAccessToken ||
        localStorage.getItem(TOKEN_KEY) ||
        sessionStorage.getItem(TOKEN_KEY) ||
        null;

      if (storedToken) {
        cachedAccessToken = storedToken;
      }

      if (onAuthSuccess) {
        onAuthSuccess(user, storedToken || undefined);
      }
    } else {
      cachedAccessToken = null;
      try {
        localStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
      } catch {}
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
      throw new Error('未取得 Google OAuth 存取權杖 (Access Token)，請確認已授權存取日曆。');
    }

    cachedAccessToken = credential.accessToken;
    cachedUser = result.user;

    try {
      localStorage.setItem(TOKEN_KEY, credential.accessToken);
      sessionStorage.setItem(TOKEN_KEY, credential.accessToken);
    } catch {}

    return { user: result.user, accessToken: credential.accessToken };
  } catch (error: any) {
    console.error('Google Sign In Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  if (cachedAccessToken) return cachedAccessToken;
  try {
    const token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    if (token) {
      cachedAccessToken = token;
      return token;
    }
  } catch {}
  return null;
};

export const clearAccessToken = () => {
  cachedAccessToken = null;
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {}
};

export const getCachedUser = (): User | null => {
  return cachedUser || auth.currentUser;
};

export const logoutGoogle = async () => {
  await signOut(auth);
  clearAccessToken();
  cachedUser = null;
};


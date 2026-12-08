import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { cloudEnabled, loadFirebase } from "../lib/firebase";

/**
 * Who is reading. status:
 *   "local"     cloud sync isn't configured: everything lives on this device
 *   "loading"   checking for a signed-in session
 *   "signed-out" / "signed-in"
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: cloudEnabled ? "loading" : "local", user: null, fb: null });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!cloudEnabled) return undefined;
    let unsub = () => {};
    let cancelled = false;
    loadFirebase()
      .then((fb) => {
        if (cancelled) return;
        unsub = fb.authApi.onAuthStateChanged(fb.auth, (user) =>
          setState({ status: user ? "signed-in" : "signed-out", user, fb }),
        );
      })
      .catch(() => !cancelled && setState({ status: "local", user: null, fb: null }));
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  const signIn = useCallback(async () => {
    setError("");
    const fb = await loadFirebase();
    if (!fb) return;
    try {
      await fb.authApi.signInWithPopup(fb.auth, new fb.authApi.GoogleAuthProvider());
    } catch (e) {
      if (e?.code !== "auth/popup-closed-by-user" && e?.code !== "auth/cancelled-popup-request") {
        setError(
          e?.code === "auth/unauthorized-domain"
            ? "This address isn't allowed to sign in yet. Add it under Firebase → Authentication → Settings → Authorized domains."
            : "Sign-in didn't work. Please try again.",
        );
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    const fb = await loadFirebase();
    if (fb) await fb.authApi.signOut(fb.auth);
  }, []);

  const value = useMemo(() => ({ ...state, error, signIn, signOut }), [state, error, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

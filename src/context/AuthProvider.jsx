import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AuthContext from "./auth-context";
import { apiFetch, getToken, setToken } from "../lib/api";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getToken()));
  const userRef = useRef(null);

  const updateUser = useCallback((nextUser) => {
    userRef.current = nextUser;
    setUser(nextUser);
  }, []);

  useEffect(() => {
    if (!getToken()) {
      return;
    }

    apiFetch("/api/auth/me")
      .then((data) => updateUser(data.user))
      .catch(() => setToken(null))
      .finally(() => setIsLoading(false));
  }, [updateUser]);

  const login = useCallback(async (email, password) => {
    const data = await apiFetch("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });

    setToken(data.token);
    updateUser(data.user);
  }, [updateUser]);

  const register = useCallback(async (fullName, email, password) => {
    const data = await apiFetch("/api/auth/register", {
      method: "POST",
      body: { fullName, email, password },
    });

    setToken(data.token);
    updateUser(data.user);
  }, [updateUser]);

  const logout = useCallback(() => {
    setToken(null);
    updateUser(null);
  }, [updateUser]);

  const toggleBookmark = useCallback(async (id) => {
    const currentUser = userRef.current;

    if (!currentUser) {
      return;
    }

    const currentBookmarks = currentUser.bookmarks || [];
    const nextBookmarks = currentBookmarks.includes(id)
      ? currentBookmarks.filter((item) => item !== id)
      : [...currentBookmarks, id];

    updateUser({ ...currentUser, bookmarks: nextBookmarks });

    try {
      const data = await apiFetch("/api/user/bookmarks", {
        method: "PUT",
        body: { bookmarks: nextBookmarks },
      });
      updateUser(data.user);
    } catch {
      updateUser({ ...userRef.current, bookmarks: currentBookmarks });
    }
  }, [updateUser]);

  const saveQuizResult = useCallback(async (result) => {
    const data = await apiFetch("/api/user/quiz-results", {
      method: "POST",
      body: result,
    });

    updateUser(data.user);
  }, [updateUser]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      login,
      register,
      logout,
      toggleBookmark,
      saveQuizResult,
      setCurrentUser: updateUser,
    }),
    [user, isLoading, login, register, logout, toggleBookmark, saveQuizResult, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;

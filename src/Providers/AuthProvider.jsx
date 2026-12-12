import { createContext, useCallback, useEffect, useState } from "react";
import { api, clearToken, getToken, setToken, UNAUTHORIZED_EVENT } from "../api/client";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  // Restore the session from the stored token.
  useEffect(() => {
    if (!getToken()) return undefined;
    let ignore = false;
    api
      .get("/admin/me")
      .then((res) => !ignore && setUser(res.data))
      .catch((err) => {
        // Only a rejected token ends the session; a network blip should not.
        if ([401, 403].includes(err.response?.status)) clearToken();
      })
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const signInAdmin = useCallback(async (email, password) => {
    const { data } = await api.post("/admin/login", { email, password });
    setToken(data.token);
    setUser(data.user);
  }, []);

  const signOutUser = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signInAdmin, signOutUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;

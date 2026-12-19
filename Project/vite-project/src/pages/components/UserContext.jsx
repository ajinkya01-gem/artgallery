import { createContext, useEffect, useState } from "react";
import api, { clearStoredSession, getStoredUser, setStoredSession } from "../../api";

export const UserContext = createContext({
  user: null,
  setUser: () => {},
  logout: () => {},
});

export function UserContextProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!getStoredUser() && token) {
      api
        .get("/auth/profile")
        .then(({ data }) => {
          setUser(data);
          setStoredSession(data);
        })
        .catch(() => {
          clearStoredSession();
          setUser(null);
        });
    }
  }, []);

  const updateUser = (nextUser, token) => {
    setUser(nextUser);
    if (nextUser) {
      setStoredSession(nextUser, token);
    } else {
      clearStoredSession();
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore network errors on logout
    }
    clearStoredSession();
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser: updateUser, logout }}>
      {children}
    </UserContext.Provider>
  );
}

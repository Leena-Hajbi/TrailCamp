
import { createContext, useContext, useState } from "react";
import { loginUser } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = sessionStorage.getItem("trailcamp_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      sessionStorage.removeItem("trailcamp_user");
      return null;
    }
  });

  const [token, setToken] = useState(
    () => sessionStorage.getItem("trailcamp_token") || null
  );

  const login = async (credentials) => {
    const data = await loginUser(credentials);

    if (!data.token) {
      throw new Error("The server did not return an authentication token.");
    }

    const loggedInUser = data.user || {
      user_id: data.user_id,
      full_name: data.full_name,
      email: data.email,
    };

    sessionStorage.setItem("trailcamp_token", data.token);
    sessionStorage.setItem(
      "trailcamp_user",
      JSON.stringify(loggedInUser)
    );

    setToken(data.token);
    setUser(loggedInUser);

    return data;
  };

  const logout = () => {
    sessionStorage.removeItem("trailcamp_token");
    sessionStorage.removeItem("trailcamp_user");

    setToken(null);
    setUser(null);
  };

  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
};

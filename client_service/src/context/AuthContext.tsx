import React, { createContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { AuthContextType, PaymentInfo, User } from "../types";

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const readStoredValue = <T,>(key: string): T | null => {
  try {
    const storedValue = window.localStorage.getItem(key);
    return storedValue ? (JSON.parse(storedValue) as T) : null;
  } catch {
    // Ignore unavailable storage and malformed/stale persisted data.
    return null;
  }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => readStoredValue<User>("user"));
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(
    () => readStoredValue<PaymentInfo>("paymentInfo"),
  );

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem("user", JSON.stringify(user));
      } else {
        window.localStorage.removeItem("user");
      }
    } catch {
      // Authentication state remains usable when browser storage is unavailable.
    }
  }, [user]);

  useEffect(() => {
    try {
      if (paymentInfo) {
        window.localStorage.setItem("paymentInfo", JSON.stringify(paymentInfo));
      } else {
        window.localStorage.removeItem("paymentInfo");
      }
    } catch {
      // Payment UI state remains usable when browser storage is unavailable.
    }
  }, [paymentInfo]);

  const login = (data: User) => setUser(data);
  const logout = () => setUser(null);
  const savePaymentInfo = (info: PaymentInfo) => setPaymentInfo(info);

  return (
    <AuthContext.Provider value={{ user, login, logout, paymentInfo, savePaymentInfo }}>
      {children}
    </AuthContext.Provider>
  );
};

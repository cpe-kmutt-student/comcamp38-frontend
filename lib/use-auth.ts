"use client";

import { useSyncExternalStore } from "react";
import { authClient } from "./auth-client";

export type UserRole = "user" | "admin" | "staff" | "academic" | "regis";

// ข้อมูล user ที่หน้าเว็บใช้ได้ ดูรายละเอียดใน docs/auth-contract.md
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
};

type Auth = {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<{ error: string | null }>;
};

function useRealAuth(): Auth {
  const { data, isPending, error, refetch } = authClient.useSession();
  const user = data?.user;

  return {
    user: user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image ?? null,
          role: (user.role as UserRole | undefined) ?? "user",
        }
      : null,
    isLoading: isPending,
    error: error ? "เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง" : null,
    retry: () => void refetch(),
    signInWithGoogle: async () => {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/application`,
        errorCallbackURL: `${window.location.origin}/login`,
      });
      return { error: error ? "เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง" : null };
    },
    signOut: async () => {
      const { error } = await authClient.signOut();
      return { error: error ? "ออกจากระบบไม่สำเร็จ ลองใหม่อีกครั้ง" : null };
    },
  };
}

const MOCK_KEY = "mock-signed-in";
const MOCK_EVENT = "mock-auth-change";

const mockUser: AuthUser = {
  id: "mock-1",
  name: "น้องทดสอบ ใจดี",
  email: "mock@example.com",
  image: null,
  role: "user",
};

function setMockSignedIn(signedIn: boolean) {
  if (signedIn) sessionStorage.setItem(MOCK_KEY, "1");
  else sessionStorage.removeItem(MOCK_KEY);
  window.dispatchEvent(new Event(MOCK_EVENT));
}

function subscribeMock(onChange: () => void) {
  window.addEventListener(MOCK_EVENT, onChange);
  return () => window.removeEventListener(MOCK_EVENT, onChange);
}

function useMockAuth(): Auth {
  const signedIn = useSyncExternalStore<boolean | null>(
    subscribeMock,
    () => sessionStorage.getItem(MOCK_KEY) === "1",
    () => null, // ฝั่ง server ยังไม่รู้ว่า login อยู่ไหม
  );

  return {
    user: signedIn ? mockUser : null,
    isLoading: signedIn === null,
    error: null,
    retry: () => {},
    signInWithGoogle: async () => {
      setMockSignedIn(true);
      return { error: null };
    },
    signOut: async () => {
      setMockSignedIn(false);
      return { error: null };
    },
  };
}

export const useAuth =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ? useMockAuth : useRealAuth;

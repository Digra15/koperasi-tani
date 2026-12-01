"use client";

import { createContext, useContext, ReactNode } from "react";
import type { SessionUser } from "@/lib/auth";

export type CoopRole = "PENGURUS" | "PETUGAS";

interface RoleContextValue {
  user: SessionUser;
  role: CoopRole;
}

const RoleContext = createContext<RoleContextValue | undefined>(undefined);

export function RoleProvider({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  return (
    <RoleContext.Provider value={{ user, role: user.role }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useCoopRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error("useCoopRole must be used within RoleProvider");
  }
  return ctx;
}

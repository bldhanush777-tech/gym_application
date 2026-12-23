"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ClientMember, PackageTier, Trainer, UserRole, UserSession } from "@/types";

interface AppContextType {
  user: UserSession | null;
  role: UserRole;
  authLoading: boolean;
  logout: () => Promise<void>;
  refreshSession: () => Promise<UserSession | null>;
  selectedClient: ClientMember | null;
  setSelectedClient: (client: ClientMember | null) => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  openClientDrawer: (client: ClientMember) => void;
  isQuickRenewOpen: boolean;
  setIsQuickRenewOpen: (open: boolean) => void;
  openQuickRenew: (client: ClientMember) => void;
  isNewMemberOpen: boolean;
  setIsNewMemberOpen: (open: boolean) => void;
  isReceiptOpen: boolean;
  setIsReceiptOpen: (open: boolean) => void;
  openReceipt: (client: ClientMember, index?: number) => void;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  packages: PackageTier[];
  trainers: Trainer[];
  clients: ClientMember[];
  refreshData: () => Promise<void>;
  expiringCount: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const AUTH_ROUTES = ["/login", "/signup", "/reset-password"];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<UserSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [selectedClient, setSelectedClient] = useState<ClientMember | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isQuickRenewOpen, setIsQuickRenewOpen] = useState(false);
  const [isNewMemberOpen, setIsNewMemberOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  const [packages, setPackages] = useState<PackageTier[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [clients, setClients] = useState<ClientMember[]>([]);
  const [expiringCount, setExpiringCount] = useState(0);

  const refreshData = useCallback(async (activeRole?: UserRole) => {
    const targetRole = activeRole || user?.role;
    if (!targetRole || targetRole === "CUSTOMER") {
      return;
    }

    try {
      const [resClients, resPkgs, resTrainers] = await Promise.all([
        fetch("/api/clients"),
        fetch("/api/packages"),
        fetch("/api/trainers"),
      ]);

      if (resClients.ok) {
        const clientData: ClientMember[] = await resClients.json();
        setClients(clientData);

        const expiring = clientData.filter((c) => {
          const end = new Date(c.endDate).getTime();
          const now = new Date().getTime();
          const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
          return diffDays >= 0 && diffDays <= 7 && c.status !== "FROZEN";
        }).length;
        setExpiringCount(expiring);

        setSelectedClient((prev) => {
          if (!prev) return prev;
          return clientData.find((c) => c.id === prev.id) || prev;
        });
      }

      if (resPkgs.ok) {
        setPackages(await resPkgs.json());
      }

      if (resTrainers.ok) {
        setTrainers(await resTrainers.json());
      }
    } catch (e) {
      console.error("Error fetching app state:", e);
    }
  }, [user?.role]);

  const refreshSession = useCallback(async (): Promise<UserSession | null> => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (res.ok) {
        const sessionData: UserSession = await res.json();
        setUser(sessionData);
        if (sessionData.role === "ADMIN" || sessionData.role === "RECEPTIONIST") {
          await refreshData(sessionData.role);
        }
        return sessionData;
      } else {
        setUser(null);
        return null;
      }
    } catch {
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [refreshData]);

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setClients([]);
      setTrainers([]);
      setExpiringCount(0);
      router.push("/login");
    }
  };

  useEffect(() => {
    const isAuthPage = AUTH_ROUTES.some((r) => pathname?.startsWith(r));
    if (!isAuthPage) {
      refreshSession();
    } else {
      setAuthLoading(false);
    }
  }, [pathname, refreshSession]);

  const openClientDrawer = (client: ClientMember) => {
    setSelectedClient(client);
    setIsDrawerOpen(true);
  };

  const openQuickRenew = (client: ClientMember) => {
    setSelectedClient(client);
    setIsQuickRenewOpen(true);
  };

  const openReceipt = (client: ClientMember) => {
    setSelectedClient(client);
    setIsReceiptOpen(true);
  };

  const role: UserRole = user?.role || "CUSTOMER";

  return (
    <AppContext.Provider
      value={{
        user,
        role,
        authLoading,
        logout,
        refreshSession,
        selectedClient,
        setSelectedClient,
        isDrawerOpen,
        setIsDrawerOpen,
        openClientDrawer,
        isQuickRenewOpen,
        setIsQuickRenewOpen,
        openQuickRenew,
        isNewMemberOpen,
        setIsNewMemberOpen,
        isReceiptOpen,
        setIsReceiptOpen,
        openReceipt,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        packages,
        trainers,
        clients,
        refreshData: () => refreshData(),
        expiringCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

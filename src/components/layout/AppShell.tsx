"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { PageTransition } from "./PageTransition";
import { CommandPalette } from "../CommandPalette";
import { ClientDetailDrawer } from "../clients/ClientDetailDrawer";
import { QuickRenewModal } from "../clients/QuickRenewModal";
import { NewMemberModal } from "../clients/NewMemberModal";
import { PrintableReceiptModal } from "../clients/PrintableReceiptModal";
import { useApp } from "@/context/AppContext";

const AUTH_ROUTES = ["/login", "/signup", "/reset-password"];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    user,
    role,
    authLoading,
    logout,
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    isNewMemberOpen,
    setIsNewMemberOpen,
    isQuickRenewOpen,
    setIsQuickRenewOpen,
    isDrawerOpen,
    setIsDrawerOpen,
    isReceiptOpen,
    setIsReceiptOpen,
    selectedClient,
    clients,
    packages,
    trainers,
    refreshData,
    openClientDrawer,
    openQuickRenew,
    openReceipt,
    expiringCount,
  } = useApp();

  const isAuthPage = AUTH_ROUTES.some((r) => pathname?.startsWith(r));

  if (isAuthPage) {
    return (
      <div className="min-h-screen bg-carbon-950 text-carbon-100 font-sans antialiased selection:bg-volt selection:text-carbon-950">
        {children}
      </div>
    );
  }

  if (authLoading && !user) {
    return (
      <div className="min-h-screen bg-carbon-950 text-carbon-100 flex items-center justify-center font-mono text-xs">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-carbon-850 border border-volt/40 flex items-center justify-center text-volt font-heading font-black text-lg animate-pulse">
            MR
          </div>
          <span className="text-carbon-400">Verifying encrypted session...</span>
        </div>
      </div>
    );
  }

  const isStaff = role === "ADMIN" || role === "RECEPTIONIST";

  return (
    <div className="min-h-screen bg-carbon-950 text-carbon-100 flex font-sans antialiased selection:bg-volt selection:text-carbon-950">
      {/* Persistent Sidebar (Desktop fixed, Mobile slide-over drawer) */}
      <Sidebar
        user={user}
        role={role}
        onLogout={logout}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        {/* Persistent Topbar */}
        <Topbar
          role={role}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenNewMemberModal={() => setIsNewMemberOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLogout={logout}
          expiringCount={expiringCount}
        />

        {/* Inner Main Viewport with Reusable Fast 60fps Page Transition */}
        <main className="flex-1 mt-16 p-4 sm:p-6 lg:p-8 min-w-0 flex flex-col">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      {/* Staff Modals & Slide-Over Drawers */}
      {isStaff && (
        <>
          <CommandPalette
            isOpen={isCommandPaletteOpen}
            onOpen={() => setIsCommandPaletteOpen(true)}
            onClose={() => setIsCommandPaletteOpen(false)}
            onOpenNewMemberModal={() => setIsNewMemberOpen(true)}
            clients={clients}
            onSelectClient={openClientDrawer}
          />

          <ClientDetailDrawer
            client={selectedClient}
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            onRefresh={refreshData}
            role={role}
            onOpenQuickRenew={openQuickRenew}
            onOpenReceipt={openReceipt}
          />

          <QuickRenewModal
            client={selectedClient}
            packages={packages}
            isOpen={isQuickRenewOpen}
            onClose={() => setIsQuickRenewOpen(false)}
            onSuccess={() => {
              refreshData();
            }}
          />

          <NewMemberModal
            isOpen={isNewMemberOpen}
            onClose={() => setIsNewMemberOpen(false)}
            packages={packages}
            trainers={trainers}
            onSuccess={() => {
              refreshData();
            }}
          />
        </>
      )}

      <PrintableReceiptModal
        client={selectedClient}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
    </div>
  );
};

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

import { apiRequest } from "@/lib/api";
import { Sidebar, type SidebarSection } from "@/components/ui/Sidebar";
import { Header } from "@/components/ui/Header";
import { UserMenu } from "@/components/ui/UserMenu";

type PortalShellProps = {
  children: ReactNode;
};

type AdminCheckResponse = {
  status: string;
  message: string;
  admin: string;
};

export function PortalShell({ children }: PortalShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function verifyAdminAccess() {
      try {
        await apiRequest<AdminCheckResponse>("admin/check/");

        if (!cancelled) {
          setIsAdmin(true);
        }
      } catch {
        if (!cancelled) {
          setIsAdmin(false);
        }
      }
    }

    void verifyAdminAccess();

    return () => {
      cancelled = true;
    };
  }, []);

  const navigation: SidebarSection[] = [
    {
      title: "Workspace",
      items: [
        {
          label: "Dashboard",
          href: "/dashboard",
        },
      ],
    },
    ...(isAdmin
      ? [
          {
            title: "Administration",
            items: [
              {
                label: "User Management",
                href: "/admin/users",
              },
            ],
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen bg-background">
      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <Sidebar
        sections={navigation}
        className={`fixed inset-y-0 left-0 z-50 h-screen transition-transform duration-200 md:sticky md:top-0 md:translate-x-0 ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        logo={
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-sm font-bold text-white">
              DW
            </div>
            <div>
              <p className="text-sm font-semibold text-white">DiWConsultix</p>
              <p className="text-xs text-[#8D93B5]">Translation Portal</p>
            </div>
          </div>
        }
        footer={
          <p className="text-xs text-[#8D93B5]">Secure document portal</p>
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          left={
            <button
              type="button"
              aria-label={
                mobileSidebarOpen ? "Close navigation" : "Open navigation"
              }
              aria-expanded={mobileSidebarOpen}
              onClick={() => setMobileSidebarOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-secondary-text transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-brand md:hidden"
            >
              {mobileSidebarOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          }
          title="Document Translation Portal"
          right={<UserMenu name="Account" />}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

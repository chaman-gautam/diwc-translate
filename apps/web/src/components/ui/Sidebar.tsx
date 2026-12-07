"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export type SidebarItem = {
  label: string;
  href: string;
  icon?: ReactNode;
  badge?: string;
};

export type SidebarSection = {
  title?: string;
  items: SidebarItem[];
};

type SidebarProps = {
  sections: SidebarSection[];
  logo?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export function Sidebar({
  sections,
  logo,
  footer,
  className = "",
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Main sidebar"
      className={`portal-sidebar flex h-screen shrink-0 flex-col ${className}`.trim()}
    >
      {logo && (
        <div className="border-b border-white/10 px-5 py-5">
          {logo}
        </div>
      )}

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <div className="space-y-6">
          {sections.map((section, sectionIndex) => (
            <div key={section.title ?? sectionIndex}>
              {section.title && (
                <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-[#8D93B5]">
                  {section.title}
                </h2>
              )}

              <ul className="space-y-1">
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(`${item.href}/`));

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className="portal-nav-item"
                      >
                        {item.icon && (
                          <span aria-hidden="true" className="flex shrink-0 items-center">
                            {item.icon}
                          </span>
                        )}

                        <span className="min-w-0 flex-1 truncate">
                          {item.label}
                        </span>

                        {item.badge && (
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {footer && (
        <div className="border-t border-white/10 p-4">
          {footer}
        </div>
      )}
    </aside>
  );
}

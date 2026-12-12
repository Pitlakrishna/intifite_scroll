"use client";

import type { ReactNode } from "react";

export type NavTab = "home" | "search" | "reels" | "create" | "profile";

interface NavItemConfig {
  id: NavTab;
  label: string;
  renderIcon: (active: boolean) => ReactNode;
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={active ? 1.8 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  );
}

function SearchIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.5 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ReelsIcon({ active }: { active: boolean }) {
  return active ? (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5Zm2.8 1.5 1.8 3H6.5L4.7 4.5h3.1Zm5.2 0 1.8 3h-3.1l-1.8-3H13Zm5.2 0L20 7.5h-3.1l-1.8-3h3.1ZM10 11.25a.75.75 0 0 1 1.14-.64l4.75 2.85a.75.75 0 0 1 0 1.28l-4.75 2.85A.75.75 0 0 1 10 16.95v-5.7Z"
      />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M3 8.5h18" />
      <path d="m8 3 2.5 5.5" />
      <path d="m14 3 2.5 5.5" />
      <path d="m10.5 12 4.5 2.75-4.5 2.75V12Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CreateIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.4 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M12 8v8" />
      <path d="M8 12h8" />
    </svg>
  );
}

function ProfileAvatar({ active }: { active: boolean }) {
  return (
    <span
      className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-fuchsia-600 text-[10px] font-bold text-white ${active ? "ring-2 ring-white ring-offset-1 ring-offset-black" : "ring-1 ring-white/40"
        }`}
      aria-hidden="true"
    >
      SK
    </span>
  );
}

const NAV_ITEMS: Record<NavTab, NavItemConfig> = {
  home: {
    id: "home",
    label: "Home",
    renderIcon: (active) => <HomeIcon active={active} />,
  },
  search: {
    id: "search",
    label: "Search",
    renderIcon: (active) => <SearchIcon active={active} />,
  },
  reels: {
    id: "reels",
    label: "Reels",
    renderIcon: (active) => <ReelsIcon active={active} />,
  },
  create: {
    id: "create",
    label: "Create",
    renderIcon: (active) => <CreateIcon active={active} />,
  },
  profile: {
    id: "profile",
    label: "Profile",
    renderIcon: (active) => <ProfileAvatar active={active} />,
  },
};

const DESKTOP_ORDER: NavTab[] = ["home", "search", "reels", "create", "profile"];
const MOBILE_ORDER: NavTab[] = ["home", "search", "create", "reels", "profile"];

interface ReelsNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

/**
 * Responsive navigation shell matching Instagram Reels:
 * left sidebar on desktop and bottom tab bar on mobile.
 */
export function DesktopSidebar({ activeTab, onSelectTab }: ReelsNavProps) {
  return (
    <aside
      aria-label="Primary navigation"
      className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-neutral-800/80 md:bg-black md:px-4 md:py-6"
    >
      <div className="px-3 pb-7 text-xl font-semibold tracking-tight text-white">
        Reels
      </div>

      <nav className="flex flex-col gap-1.5">
        {DESKTOP_ORDER.map((tabId) => {
          const item = NAV_ITEMS[tabId];
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-full items-center gap-4 rounded-xl px-3 py-3 text-left text-[15px] transition-colors ${isActive
                ? "bg-neutral-900 font-semibold text-white"
                : "font-normal text-neutral-300 hover:bg-neutral-900/60 hover:text-white"
                }`}
            >
              {item.renderIcon(isActive)}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

/**
 * Mobile bottom navigation bar matching the 5-icon Instagram Reels footer.
 */
export function MobileBottomNav({ activeTab, onSelectTab }: ReelsNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="flex h-14 shrink-0 items-center justify-around border-t border-neutral-800/90 bg-black px-2 md:hidden"
    >
      {MOBILE_ORDER.map((tabId) => {
        const item = NAV_ITEMS[tabId];
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            aria-label={item.label}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-11 w-12 items-center justify-center rounded-lg transition-colors ${isActive ? "text-white" : "text-neutral-400 hover:text-white"
              }`}
          >
            {item.renderIcon(isActive)}
          </button>
        );
      })}
    </nav>
  );
}
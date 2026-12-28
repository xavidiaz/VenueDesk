import { NavLink, Outlet, useLocation } from "react-router";

const titles: Record<string, string> = {
  "/": "Home",
  "/bookings": "Bookings",
  "/events": "Events",
  "/events/new": "New Event",
  "/door": "Door",
};

function usePageTitle(): string {
  const { pathname } = useLocation();
  // Exact match first, then fall back to /events/:id pattern
  return titles[pathname] ?? (pathname.startsWith("/events/") ? "Event" : "");
}

const navItems = [
  {
    to: "/",
    label: "Home",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1h-2z" />
      </svg>
    ),
  },
  {
    to: "/bookings",
    label: "Bookings",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
  },
  {
    to: "/events",
    label: "Events",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    to: "/door",
    label: "Door",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
      </svg>
    ),
  },
];

export default function Layout() {
  const title = usePageTitle();

  return (
    <div className="min-h-screen bg-base-200">
      {/* Top App Bar */}
      <header className="bg-base-100 sticky top-0 z-30 h-14 flex items-center px-4 shadow-sm">
        <h1 className="text-lg font-semibold">{title}</h1>
      </header>

      {/* Page content */}
      <main className="px-4 py-4 pb-24">
        <Outlet />
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-base-100 border-t border-base-200 h-16">
        <div className="flex h-full items-center justify-around">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 ${
                  isActive ? "text-primary" : "text-base-content/60"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`relative flex items-center justify-center ${isActive ? "" : ""}`}>
                    {isActive && (
                      <span className="absolute inset-x-[-8px] inset-y-[-4px] rounded-full bg-primary/15" />
                    )}
                    <span className="relative">{item.icon}</span>
                  </span>
                  <span className={`text-xs ${isActive ? "font-semibold" : ""}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

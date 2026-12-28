import { Outlet, useLocation } from "react-router";

const titles: Record<string, string> = {
  "/": "Bookings",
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


export default function Layout() {
  const title = usePageTitle();

  return (
    <div className="min-h-screen bg-base-200">
      {/* Top App Bar */}
      <header className="bg-base-100 sticky top-0 z-30 h-14 flex items-center px-4 shadow-sm">
        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
      </header>

      {/* Page content */}
      <main className="px-4 py-4">
        <Outlet />
      </main>

    </div>
  );
}

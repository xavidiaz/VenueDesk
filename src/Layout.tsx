import { NavLink, Outlet } from "react-router";
import { useAuth } from "./auth/AuthContext.tsx";

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        `btn btn-sm btn-ghost font-semibold ${isActive ? "btn-active text-primary" : ""}`
      }
    >
      {label}
    </NavLink>
  );
}

export default function Layout() {
  const { username, logout } = useAuth();

  return (
    <div className="min-h-screen bg-base-200">
      {/* Top App Bar */}
      <nav className="navbar bg-base-100 shadow-sm sticky top-0 z-30 px-4">
        <div className="navbar-start">
          <NavLink
            to="/"
            className="text-xl font-extrabold text-primary tracking-tight"
          >
            VenueDesk
          </NavLink>
        </div>

        {/* Desktop nav */}
        <div className="navbar-center hidden md:flex gap-1">
          <NavItem to="/" label="Home" />
          <NavItem to="/bookings" label="Bookings" />
          <NavItem to="/events" label="Events" />
          <NavItem to="/door" label="Door" />
        </div>

        {/* Desktop sign-out */}
        {username && (
          <div className="navbar-end hidden md:flex items-center gap-2">
            <span className="text-sm text-base-content/60">{username}</span>
            <button className="btn btn-ghost btn-sm" onClick={logout}>
              Sign out
            </button>
          </div>
        )}

        {/* Mobile hamburger */}
        <div className="navbar-end md:hidden">
          <div className="dropdown dropdown-end">
            <button
              tabIndex={0}
              className="btn btn-ghost btn-sm btn-square"
              aria-label="Open menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <ul
              tabIndex={0}
              className="dropdown-content menu bg-base-100 rounded-box z-40 mt-3 w-48 p-2 shadow-lg border border-base-300"
            >
              <li>
                <NavLink to="/" end>Home</NavLink>
              </li>
              <li>
                <NavLink to="/bookings">Bookings</NavLink>
              </li>
              <li>
                <NavLink to="/events">Events</NavLink>
              </li>
              <li>
                <NavLink to="/door">Door</NavLink>
              </li>
              {username && (
                <li className="border-t border-base-300 mt-2 pt-2">
                  <button onClick={logout}>Sign out ({username})</button>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      {/* Page content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

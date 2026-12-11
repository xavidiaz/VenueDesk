import { NavLink, Outlet } from "react-router";
import type { CSSProperties } from "react";

const navStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 24,
  padding: "0 24px",
  height: 56,
  background: "#fff",
  borderBottom: "1px solid #e5e7eb",
  position: "sticky",
  top: 0,
  zIndex: 10,
};

const linkBase: CSSProperties = {
  textDecoration: "none",
  fontSize: 14,
  fontWeight: 600,
  color: "#6b7280",
  padding: "6px 0",
  borderBottom: "2px solid transparent",
  transition: "color 0.15s, border-color 0.15s",
};

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        ...linkBase,
        color: isActive ? "#6366f1" : "#6b7280",
        borderBottomColor: isActive ? "#6366f1" : "transparent",
      })}
    >
      {label}
    </NavLink>
  );
}

export default function Layout() {
  return (
    <div style={{ minHeight: "100vh", background: "#f9fafb" }}>
      <nav style={navStyle}>
        <NavLink
          to="/"
          style={{
            fontWeight: 800,
            fontSize: 18,
            color: "#6366f1",
            textDecoration: "none",
            marginRight: 16,
          }}
        >
          VenueDesk
        </NavLink>
        <NavItem to="/" label="Home" />
        <NavItem to="/bookings" label="Bookings" />
        <NavItem to="/events" label="Events" />
        <NavItem to="/door" label="Door" />
      </nav>
      <main style={{ maxWidth: 960, margin: "0 auto", padding: "24px 16px" }}>
        <Outlet />
      </main>
    </div>
  );
}

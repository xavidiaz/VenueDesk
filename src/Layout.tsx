import { Outlet } from "react-router";

export default function Layout() {
  return (
    <div className="min-h-screen bg-base-200">
      <main className="px-4 pb-4">
        <Outlet />
      </main>
    </div>
  );
}

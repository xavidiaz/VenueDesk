import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import { AuthProvider, useAuth } from "./auth/AuthContext.tsx";
import LoginScreen from "./auth/LoginScreen.tsx";
import Layout from "./Layout.tsx";
import Home from "./pages/Home.tsx";
import BookingsList from "./pages/BookingsList.tsx";
import BookingDetail from "./pages/BookingDetail.tsx";
import BookingNew from "./pages/BookingNew.tsx";
import EventsList from "./pages/EventsList.tsx";
import EventDetail from "./pages/EventDetail.tsx";
import EventNew from "./pages/EventNew.tsx";
import Door from "./pages/Door.tsx";
import "./index.css";

function App() {
  const { needsLogin } = useAuth();

  if (needsLogin === null) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (needsLogin) return <LoginScreen />;

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="bookings" element={<BookingsList />} />
          <Route path="bookings/new" element={<BookingNew />} />
          <Route path="bookings/:id" element={<BookingDetail />} />
          <Route path="events" element={<EventsList />} />
          <Route path="events/new" element={<EventNew />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="door" element={<Door />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);

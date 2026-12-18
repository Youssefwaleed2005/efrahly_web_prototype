import { Container } from "react-bootstrap";
import { Link, Outlet, useLocation } from "react-router-dom";
import { AppNavbar } from "./AppNavbar";
import { AssistantWidget } from "./AssistantWidget";

const YEAR = new Date().getFullYear();

// Wraps every page: navbar on top, page content in the middle, footer at the bottom.
export function Layout() {
  // Guests opening an invitation (/i/...) don't need the AI chat, so hide it there
  const isGuestPage = useLocation().pathname.startsWith("/i/");

  return (
    <div className="app-shell">
      <AppNavbar />
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <Container className="d-flex flex-column flex-sm-row justify-content-between gap-2">
          <span>© {YEAR} Efrahly · Web Programming project prototype</span>
          <span className="d-flex gap-3">
            <Link to="/templates">Templates</Link>
            <Link to="/about">About</Link>
          </span>
        </Container>
      </footer>
      {!isGuestPage && <AssistantWidget />}
    </div>
  );
}

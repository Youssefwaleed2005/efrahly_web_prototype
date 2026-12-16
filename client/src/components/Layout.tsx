import { Container } from "react-bootstrap";
import { Link, Outlet } from "react-router-dom";
import { AppNavbar } from "./AppNavbar";

const YEAR = new Date().getFullYear();

// Wraps every page: navbar on top, page content in the middle, footer at the bottom.
export function Layout() {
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
    </div>
  );
}

import { Button, Container, Nav, Navbar } from "react-bootstrap";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { LinkButton } from "./LinkButton";

// Same navigation bar on every page. Links change depending on whether a host is logged in.
export function AppNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <Navbar expand="md" className="app-navbar" collapseOnSelect>
      <Container>
        <Navbar.Brand as={Link} to="/" className="brand d-flex align-items-center gap-2">
          <img src="/logo-icon.png" alt="" className="brand-icon" />
          <span>
            Efrahly<span className="brand-dot">.</span>
          </span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end eventKey="home">
              Home
            </Nav.Link>
            <Nav.Link as={NavLink} to="/templates" eventKey="templates">
              Templates
            </Nav.Link>
            <Nav.Link as={NavLink} to="/about" eventKey="about">
              About
            </Nav.Link>
            {user && (
              <Nav.Link as={NavLink} to="/dashboard" eventKey="dashboard">
                Dashboard
              </Nav.Link>
            )}
          </Nav>
          <Nav className="align-items-md-center gap-2">
            {user ? (
              <>
                <Navbar.Text className="me-md-2">
                  Hi, <strong>{user.name.split(" ")[0]}</strong>
                </Navbar.Text>
                <LinkButton to="/editor" variant="primary" size="sm">
                  + New invitation
                </LinkButton>
                <Button variant="outline-secondary" size="sm" onClick={handleLogout}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login" eventKey="login">
                  Log in
                </Nav.Link>
                <LinkButton to="/signup" variant="primary" size="sm">
                  Sign up
                </LinkButton>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

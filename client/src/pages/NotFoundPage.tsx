import { Container } from "react-bootstrap";
import { LinkButton } from "../components/LinkButton";

export function NotFoundPage() {
  return (
    <Container className="py-5 text-center">
      <h1 className="section-title">Page not found</h1>
      <p className="text-muted">The page you're looking for doesn't exist.</p>
      <LinkButton to="/">
        Go home
      </LinkButton>
    </Container>
  );
}

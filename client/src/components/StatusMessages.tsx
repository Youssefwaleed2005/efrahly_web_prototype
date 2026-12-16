import { Alert, Spinner } from "react-bootstrap";

export function Loading({ text = "Loading…" }: { text?: string }) {
  return (
    <div className="d-flex align-items-center justify-content-center gap-2 py-5 text-muted">
      <Spinner animation="border" size="sm" /> {text}
    </div>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <Alert variant="danger" className="my-4">
      {message}
    </Alert>
  );
}

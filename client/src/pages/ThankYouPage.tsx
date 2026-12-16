import { Card, Container } from "react-bootstrap";
import { useLocation, useParams } from "react-router-dom";
import { LinkButton } from "../components/LinkButton";

interface ThanksState {
  guestName?: string;
  attending?: boolean;
  coupleNames?: string;
}

// Shown after a guest submits the RSVP form.
export function ThankYouPage() {
  const { slug } = useParams();
  const state = (useLocation().state ?? {}) as ThanksState;
  const firstName = state.guestName?.split(" ")[0];

  return (
    <Container className="py-5 d-flex justify-content-center">
      <Card className="form-card text-center thanks-card">
        <Card.Body className="p-5">
          <div className="thanks-icon">{state.attending === false ? "💌" : "🎉"}</div>
          <h1 className="h3 mt-3">Thank you{firstName ? `, ${firstName}` : ""}!</h1>
          <p className="text-muted">
            {state.attending === false
              ? `Your reply has been sent. ${state.coupleNames ?? "The couple"} will miss you!`
              : `Your RSVP has been sent. ${state.coupleNames ?? "The couple"} can't wait to celebrate with you.`}
          </p>
          <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center mt-4">
            <LinkButton to={`/i/${slug}`} variant="outline-primary">
              Back to invitation
            </LinkButton>
            <LinkButton to="/">
              Create your own invitation
            </LinkButton>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}

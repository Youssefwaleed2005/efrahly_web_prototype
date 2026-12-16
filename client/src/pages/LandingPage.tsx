import { Col, Container, Row } from "react-bootstrap";
import { InvitationDesign } from "../components/invitation/InvitationDesign";
import type { Template } from "../types";
import { LinkButton } from "../components/LinkButton";

// A sample design shown in the hero (static, so the landing page works without the API).
const sampleTemplate: Template = {
  _id: "sample",
  name: "Rose Garden",
  description: "",
  layout: "classic",
  previewImage: null,
  styles: { primaryColor: "#b5536b", fontHeading: "Great Vibes", background: "#fff5f6" },
};

const steps = [
  { n: "1", title: "Pick a design", text: "Choose from ready-made invitation designs." },
  { n: "2", title: "Add your details", text: "Names, date, venue. See it update live as you type." },
  { n: "3", title: "Share one link", text: "Send it on WhatsApp, Instagram or anywhere." },
  { n: "4", title: "Track RSVPs", text: "Guests reply on the invitation; you see it all on your dashboard." },
];

export function LandingPage() {
  return (
    <>
      <section className="hero">
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={6}>
              <p className="eyebrow">Digital wedding invitations</p>
              <h1 className="hero-title">
                Beautiful invitations.
                <br />
                Every RSVP in one place.
              </h1>
              <p className="hero-text">
                Design your wedding invitation in minutes, share it as a link, and let guests reply
                right on the invitation. No printing, no chasing replies on WhatsApp.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <LinkButton to="/templates" size="lg">
                  Browse designs
                </LinkButton>
                <LinkButton to="/signup" size="lg" variant="outline-primary">
                  Create an account
                </LinkButton>
              </div>
            </Col>
            <Col lg={6}>
              <div className="hero-preview">
                <InvitationDesign
                  template={sampleTemplate}
                  content={{
                    coupleNames: "Salma & Omar",
                    date: "2027-06-12T19:00",
                    venue: "The Nile Garden, Cairo",
                    message: "",
                  }}
                />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="py-5">
        <Container>
          <h2 className="section-title text-center mb-4">How it works</h2>
          <Row xs={1} sm={2} lg={4} className="g-4">
            {steps.map((s) => (
              <Col key={s.n}>
                <div className="step-card h-100">
                  <span className="step-number">{s.n}</span>
                  <h3 className="h5 mt-3">{s.title}</h3>
                  <p className="text-muted mb-0">{s.text}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>
    </>
  );
}

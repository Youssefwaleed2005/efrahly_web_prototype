import { Badge, Card, Col, Container, Row } from "react-bootstrap";

const plans = [
  {
    name: "Free",
    price: "0 EGP",
    features: ["1 invitation", "All built-in designs", "Unlimited RSVPs", "Shareable link"],
    available: true,
  },
  {
    name: "Premium",
    price: "Coming soon",
    features: ["Unlimited invitations", "Custom designs & photos", "Guest reminders", "Export guest list"],
    available: false,
  },
];

// Static page: what Efrahly is, and a preview of future plans.
export function AboutPage() {
  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col lg={8} className="text-center mb-5">
          <p className="eyebrow">About Efrahly</p>
          <h1 className="section-title">Wedding invitations, made simple</h1>
          <p className="text-muted">
            Efrahly lets couples design a digital wedding invitation, share it with a single link, and
            collect every RSVP in one dashboard. No printing costs and no chasing replies across chat
            apps. This version is a prototype built for a university Web Programming course.
          </p>
        </Col>
      </Row>

      <Row xs={1} md={2} className="g-4 justify-content-center">
        {plans.map((p) => (
          <Col key={p.name} lg={4}>
            <Card className={`form-card h-100 ${p.available ? "" : "plan-muted"}`}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h2 className="h5 mb-0">{p.name}</h2>
                  {!p.available && <Badge bg="secondary">Soon</Badge>}
                </div>
                <p className="fs-4 fw-semibold mb-3">{p.price}</p>
                <ul className="list-unstyled mb-0">
                  {p.features.map((f) => (
                    <li key={f} className="mb-2">
                      ✓ {f}
                    </li>
                  ))}
                </ul>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}

import { useEffect, useState } from "react";
import { Badge, Card, Col, Container, Row } from "react-bootstrap";
import { api } from "../api";
import { InvitationDesign } from "../components/invitation/InvitationDesign";
import { ErrorMessage, Loading } from "../components/StatusMessages";
import type { Template } from "../types";
import { LinkButton } from "../components/LinkButton";

// Placeholder text so every card shows a filled-in example.
const sampleContent = {
  coupleNames: "Nour & Karim",
  date: "2027-04-24T18:30",
  venue: "Grand Hall, Alexandria",
  message: "",
};

export function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getTemplates()
      .then(setTemplates)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <p className="eyebrow">Template gallery</p>
        <h1 className="section-title">Choose your design</h1>
        <p className="text-muted">Every design can be personalized with your own details and colors.</p>
      </div>

      {loading && <Loading text="Loading designs…" />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && templates.length === 0 && (
        <p className="text-center text-muted">
          No templates yet. Run <code>npm run seed</code> in the server folder.
        </p>
      )}

      <Row xs={1} md={2} xl={4} className="g-4">
        {templates.map((t) => (
          <Col key={t._id}>
            <Card className="template-card h-100">
              <div className="template-thumb">
                <div className="template-thumb-inner">
                  <InvitationDesign template={t} content={sampleContent} />
                </div>
              </div>
              <Card.Body className="d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-1">
                  <Card.Title className="mb-0">{t.name}</Card.Title>
                  <Badge bg="light" text="dark" className="text-capitalize">
                    {t.layout}
                  </Badge>
                </div>
                <Card.Text className="text-muted small flex-grow-1">{t.description}</Card.Text>
                <LinkButton to={`/editor?template=${t._id}`} className="w-100">
                  Use this design
                </LinkButton>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Alert, Badge, Button, Card, Col, Container, Form, InputGroup, Row } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth/AuthContext";
import { CopyLinkButton } from "../components/CopyLinkButton";
import { invitationUrl } from "../links";
import { InvitationDesign } from "../components/invitation/InvitationDesign";
import { LocationPicker } from "../components/map/LocationPicker";
import { ErrorMessage, Loading } from "../components/StatusMessages";
import type { Invitation, MapLocation, Template } from "../types";
import { LinkButton } from "../components/LinkButton";

interface EditorForm {
  templateId: string;
  coupleNames: string;
  date: string; // value of <input type="datetime-local">, e.g. "2027-06-12T19:00"
  venue: string;
  message: string;
  primaryColor: string; // "" = use the template's color
}

type Errors = Partial<Record<keyof EditorForm, string>>;

function validate(f: EditorForm): Errors {
  const e: Errors = {};
  if (!f.templateId) e.templateId = "Please choose a design.";
  if (!f.coupleNames.trim()) e.coupleNames = "Couple names are required.";
  else if (f.coupleNames.trim().length < 3) e.coupleNames = "Names are too short.";
  if (!f.date) e.date = "Please choose the date and time.";
  else if (new Date(f.date).getTime() < Date.now()) e.date = "The wedding date must be in the future.";
  if (!f.venue.trim()) e.venue = "Venue is required.";
  if (f.message.length > 200) e.message = "Message must be under 200 characters.";
  return e;
}

export function EditorPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState<EditorForm>({
    templateId: searchParams.get("template") ?? "",
    coupleNames: "",
    date: "",
    venue: "",
    message: "",
    primaryColor: "",
  });
  // Map pin for the venue (optional). Kept outside `form` because it's not a text field.
  const [venueLocation, setVenueLocation] = useState<MapLocation | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Invitation | null>(null);

  useEffect(() => {
    api
      .getTemplates()
      .then((list) => {
        setTemplates(list);
        // No template in the URL (or an unknown one)? Start with the first design.
        setForm((f) =>
          list.some((t) => t._id === f.templateId) ? f : { ...f, templateId: list[0]?._id ?? "" }
        );
      })
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const update = (field: keyof EditorForm, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const selectedTemplate = templates.find((t) => t._id === form.templateId);

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!user) return;
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError("");
    try {
      const invitation = await api.createInvitation({
        userId: user._id,
        templateId: form.templateId,
        coupleNames: form.coupleNames.trim(),
        date: new Date(form.date).toISOString(),
        venue: form.venue.trim(),
        location: venueLocation ?? undefined,
        message: form.message.trim(),
        styleOverrides: form.primaryColor ? { primaryColor: form.primaryColor } : {},
      });
      setCreated(invitation);
    } catch (err) {
      setServerError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading text="Loading editor…" />;
  if (loadError) {
    return (
      <Container className="py-5">
        <ErrorMessage message={loadError} />
      </Container>
    );
  }

  // After saving: show the shareable link instead of the form.
  if (created) {
    const url = invitationUrl(created.slug);
    return (
      <Container className="py-5 d-flex justify-content-center">
        <Card className="form-card text-center thanks-card">
          <Card.Body className="p-5">
            <div className="thanks-icon">💍</div>
            <h1 className="h3 mt-3">Your invitation is ready!</h1>
            <p className="text-muted">Share this link with your guests. They can RSVP right on the invitation.</p>
            <InputGroup className="my-4">
              <Form.Control value={url} readOnly aria-label="Invitation link" />
              <CopyLinkButton url={url} />
            </InputGroup>
            <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
              <LinkButton to={`/i/${created.slug}`} variant="outline-primary">
                Open invitation
              </LinkButton>
              <LinkButton to="/dashboard">
                Go to dashboard
              </LinkButton>
            </div>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  const templateColor = selectedTemplate?.styles.primaryColor ?? "#000000";

  return (
    <Container className="py-4 py-md-5">
      <div className="mb-4">
        <p className="eyebrow mb-1">Invitation editor</p>
        <h1 className="section-title mb-0">Design your invitation</h1>
      </div>

      <Row className="g-4 g-lg-5">
        {/* Form */}
        <Col lg={5}>
          <Card className="form-card">
            <Card.Body className="p-4">
              {serverError && <Alert variant="danger">{serverError}</Alert>}

              <Form noValidate onSubmit={handleSubmit}>
                <Form.Group className="mb-4">
                  <Form.Label>Design</Form.Label>
                  <div className="template-picker">
                    {templates.map((t) => (
                      <button
                        type="button"
                        key={t._id}
                        className={`template-chip ${t._id === form.templateId ? "active" : ""}`}
                        onClick={() => {
                          update("templateId", t._id);
                          update("primaryColor", ""); // reset color to the new design's default
                        }}
                      >
                        <span
                          className="template-chip-swatch"
                          style={{ background: t.styles.background, borderColor: t.styles.primaryColor }}
                        >
                          <span style={{ background: t.styles.primaryColor }} />
                        </span>
                        {t.name}
                      </button>
                    ))}
                  </div>
                  {errors.templateId && <div className="invalid-feedback d-block">{errors.templateId}</div>}
                </Form.Group>

                <Form.Group className="mb-3" controlId="coupleNames">
                  <Form.Label>Couple names</Form.Label>
                  <Form.Control
                    value={form.coupleNames}
                    onChange={(e) => update("coupleNames", e.target.value)}
                    isInvalid={!!errors.coupleNames}
                    placeholder="e.g. Layla & Adam"
                  />
                  <Form.Control.Feedback type="invalid">{errors.coupleNames}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="date">
                  <Form.Label>Date & time</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={form.date}
                    onChange={(e) => update("date", e.target.value)}
                    isInvalid={!!errors.date}
                  />
                  <Form.Control.Feedback type="invalid">{errors.date}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="venue">
                  <Form.Label>Venue</Form.Label>
                  <Form.Control
                    value={form.venue}
                    onChange={(e) => update("venue", e.target.value)}
                    isInvalid={!!errors.venue}
                    placeholder="e.g. The Nile Garden, Cairo"
                  />
                  <Form.Control.Feedback type="invalid">{errors.venue}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>
                    Venue on the map <span className="text-muted">(optional)</span>
                  </Form.Label>
                  <LocationPicker
                    value={venueLocation}
                    onChange={setVenueLocation}
                    // If the venue field is still empty, fill it with the place's name
                    onPlaceName={(name) => {
                      if (!form.venue.trim()) update("venue", name);
                    }}
                    color={form.primaryColor || templateColor}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="message">
                  <Form.Label>
                    Personal message <span className="text-muted">(optional)</span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    isInvalid={!!errors.message}
                    placeholder="e.g. We can't wait to celebrate with you!"
                  />
                  <Form.Text className={form.message.length > 200 ? "text-danger" : "text-muted"}>
                    {form.message.length}/200
                  </Form.Text>
                  <Form.Control.Feedback type="invalid">{errors.message}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-4" controlId="primaryColor">
                  <Form.Label>Accent color</Form.Label>
                  <div className="d-flex align-items-center gap-2">
                    <Form.Control
                      type="color"
                      value={form.primaryColor || templateColor}
                      onChange={(e) => update("primaryColor", e.target.value)}
                      title="Choose accent color"
                    />
                    {form.primaryColor ? (
                      <Button variant="link" size="sm" onClick={() => update("primaryColor", "")}>
                        Reset to design default
                      </Button>
                    ) : (
                      <Badge bg="light" text="dark">
                        Design default
                      </Badge>
                    )}
                  </div>
                </Form.Group>

                <Button type="submit" className="w-100" size="lg" disabled={submitting}>
                  {submitting ? "Creating…" : "Create invitation"}
                </Button>
                <p className="text-muted small text-center mt-3 mb-0">
                  Drag-and-drop editing and photo uploads: coming soon.
                </p>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        {/* Live preview: re-renders on every keystroke */}
        <Col lg={7}>
          <div className="editor-preview">
            <p className="text-muted small text-uppercase fw-semibold mb-2">Live preview</p>
            {selectedTemplate ? (
              <InvitationDesign
                template={selectedTemplate}
                styleOverrides={form.primaryColor ? { primaryColor: form.primaryColor } : {}}
                content={{
                  coupleNames: form.coupleNames,
                  date: form.date,
                  venue: form.venue,
                  message: form.message,
                }}
              />
            ) : (
              <p className="text-muted">No designs available. Run the seed script on the server.</p>
            )}
          </div>
        </Col>
      </Row>
    </Container>
  );
}

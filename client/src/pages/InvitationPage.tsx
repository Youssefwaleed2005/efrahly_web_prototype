import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { InvitationDesign } from "../components/invitation/InvitationDesign";
import { ErrorMessage, Loading } from "../components/StatusMessages";
import { MEAL_CHOICES } from "../types";
import type { Invitation } from "../types";

interface RsvpForm {
  guestName: string;
  attending: "" | "yes" | "no";
  guestCount: string;
  mealChoice: string;
  message: string;
}

type FormErrors = Partial<Record<keyof RsvpForm, string>>;

const emptyForm: RsvpForm = { guestName: "", attending: "", guestCount: "1", mealChoice: "", message: "" };

// Client-side validation (the server checks the same rules again).
function validate(form: RsvpForm): FormErrors {
  const errors: FormErrors = {};
  if (!form.guestName.trim()) errors.guestName = "Please enter your name.";
  else if (form.guestName.trim().length < 2) errors.guestName = "Name is too short.";
  if (!form.attending) errors.attending = "Please let us know if you can come.";
  if (form.attending === "yes") {
    const count = Number(form.guestCount);
    if (!Number.isInteger(count) || count < 1 || count > 10) {
      errors.guestCount = "Number of guests must be between 1 and 10.";
    }
    if (!form.mealChoice) errors.mealChoice = "Please choose a meal.";
  }
  if (form.message.length > 300) errors.message = "Message must be under 300 characters.";
  return errors;
}

// The public page guests open from the shared link: /i/:slug
export function InvitationPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState<RsvpForm>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getInvitationBySlug(slug)
      .then(setInvitation)
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  const update = (field: keyof RsvpForm, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined })); // clear the error while typing
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!invitation) return;

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const attending = form.attending === "yes";
    setSubmitting(true);
    setSubmitError("");
    try {
      await api.submitRsvp({
        invitationId: invitation._id,
        guestName: form.guestName.trim(),
        attending,
        guestCount: attending ? Number(form.guestCount) : 0,
        mealChoice: attending ? form.mealChoice : null,
        message: form.message.trim(),
      });
      navigate(`/i/${slug}/thanks`, {
        state: { guestName: form.guestName.trim(), attending, coupleNames: invitation.coupleNames },
      });
    } catch (err) {
      setSubmitError((err as Error).message);
      setSubmitting(false);
    }
  };

  if (loading) return <Loading text="Opening invitation…" />;
  if (loadError || !invitation) {
    return (
      <Container className="py-5">
        <ErrorMessage message={loadError || "Invitation not found"} />
      </Container>
    );
  }

  const accent = invitation.styleOverrides?.primaryColor ?? invitation.templateId.styles.primaryColor;

  return (
    <Container className="py-4 py-md-5">
      <Row className="g-4 g-lg-5 justify-content-center">
        <Col lg={7}>
          <div className="invitation-live">
            <InvitationDesign
              template={invitation.templateId}
              styleOverrides={invitation.styleOverrides}
              content={invitation}
            />
          </div>
        </Col>

        <Col lg={5}>
          <Card className="form-card">
            <Card.Body className="p-4">
              <h2 className="h4 mb-1">RSVP</h2>
              <p className="text-muted small mb-4">Kindly let {invitation.coupleNames} know if you can make it.</p>

              {submitError && <Alert variant="danger">{submitError}</Alert>}

              <Form noValidate onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="guestName">
                  <Form.Label>Your name</Form.Label>
                  <Form.Control
                    value={form.guestName}
                    onChange={(e) => update("guestName", e.target.value)}
                    isInvalid={!!errors.guestName}
                    placeholder="e.g. Mariam Hassan"
                  />
                  <Form.Control.Feedback type="invalid">{errors.guestName}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Will you attend?</Form.Label>
                  <div className="d-flex gap-2">
                    {(["yes", "no"] as const).map((v) => (
                      <Button
                        key={v}
                        type="button"
                        className="flex-fill"
                        variant={form.attending === v ? "primary" : "outline-secondary"}
                        style={form.attending === v ? { background: accent, borderColor: accent } : undefined}
                        onClick={() => update("attending", v)}
                        aria-pressed={form.attending === v}
                      >
                        {v === "yes" ? "Joyfully accept" : "Regretfully decline"}
                      </Button>
                    ))}
                  </div>
                  {errors.attending && <div className="invalid-feedback d-block">{errors.attending}</div>}
                </Form.Group>

                {form.attending === "yes" && (
                  <Row className="g-3 mb-3">
                    <Col sm={5}>
                      <Form.Group controlId="guestCount">
                        <Form.Label>Number of guests</Form.Label>
                        <Form.Control
                          type="number"
                          min={1}
                          max={10}
                          value={form.guestCount}
                          onChange={(e) => update("guestCount", e.target.value)}
                          isInvalid={!!errors.guestCount}
                        />
                        <Form.Control.Feedback type="invalid">{errors.guestCount}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col sm={7}>
                      <Form.Group controlId="mealChoice">
                        <Form.Label>Meal</Form.Label>
                        <Form.Select
                          value={form.mealChoice}
                          onChange={(e) => update("mealChoice", e.target.value)}
                          isInvalid={!!errors.mealChoice}
                        >
                          <option value="">Choose…</option>
                          {MEAL_CHOICES.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">{errors.mealChoice}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                )}

                <Form.Group className="mb-4" controlId="message">
                  <Form.Label>
                    Message for the couple <span className="text-muted">(optional)</span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    isInvalid={!!errors.message}
                  />
                  <Form.Control.Feedback type="invalid">{errors.message}</Form.Control.Feedback>
                </Form.Group>

                <Button type="submit" className="w-100" size="lg" disabled={submitting}>
                  {submitting ? "Sending…" : "Send RSVP"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

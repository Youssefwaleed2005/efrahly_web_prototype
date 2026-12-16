import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Card, Container, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth/AuthContext";

interface SignupForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

type Errors = Partial<Record<keyof SignupForm, string>>;

function validate(f: SignupForm): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Name is required.";
  if (!f.email.trim()) e.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Please enter a valid email.";
  if (f.password.length < 6) e.password = "Password must be at least 6 characters.";
  if (f.confirmPassword !== f.password) e.confirmPassword = "Passwords do not match.";
  return e;
}

export function SignupPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<SignupForm>({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field: keyof SignupForm, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError("");
    try {
      const user = await api.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      login(user); // log in right after signing up
      navigate("/templates");
    } catch (err) {
      setServerError((err as Error).message);
      setSubmitting(false);
    }
  };

  const field = (
    key: keyof SignupForm,
    label: string,
    type = "text",
    autoComplete?: string
  ) => (
    <Form.Group className="mb-3" controlId={key}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        type={type}
        value={form[key]}
        onChange={(e) => update(key, e.target.value)}
        isInvalid={!!errors[key]}
        autoComplete={autoComplete}
      />
      <Form.Control.Feedback type="invalid">{errors[key]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <Container className="py-5 d-flex justify-content-center">
      <Card className="form-card auth-card">
        <Card.Body className="p-4 p-md-5">
          <h1 className="h3 mb-1">Create your account</h1>
          <p className="text-muted mb-4">Start designing your wedding invitation.</p>

          {serverError && <Alert variant="danger">{serverError}</Alert>}

          <Form noValidate onSubmit={handleSubmit}>
            {field("name", "Full name", "text", "name")}
            {field("email", "Email", "email", "email")}
            {field("password", "Password", "password", "new-password")}
            {field("confirmPassword", "Confirm password", "password", "new-password")}

            <Button type="submit" className="w-100 mt-2" size="lg" disabled={submitting}>
              {submitting ? "Creating account…" : "Sign up"}
            </Button>
          </Form>

          <p className="text-center text-muted mt-4 mb-0">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}

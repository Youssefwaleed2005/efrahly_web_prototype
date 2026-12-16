import { useEffect, useState } from "react";
import { Badge, Button, Card, Col, Collapse, Container, Row, Table } from "react-bootstrap";
import { api } from "../api";
import { useAuth } from "../auth/AuthContext";
import { CopyLinkButton } from "../components/CopyLinkButton";
import { formatLongDate } from "../components/invitation/styleUtils";
import { ErrorMessage, Loading } from "../components/StatusMessages";
import { invitationUrl } from "../links";
import type { Invitation, RsvpResponse } from "../types";
import { LinkButton } from "../components/LinkButton";

interface InvitationWithResponses {
  invitation: Invitation;
  responses: RsvpResponse[];
}

// Counts are calculated here from the list of responses (no extra API endpoint needed).
function summarize(responses: RsvpResponse[]) {
  const attending = responses.filter((r) => r.attending);
  return {
    total: responses.length,
    attending: attending.length,
    declined: responses.length - attending.length,
    guests: attending.reduce((sum, r) => sum + r.guestCount, 0),
  };
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-box">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function InvitationCard({ item }: { item: InvitationWithResponses }) {
  const [open, setOpen] = useState(false);
  const { invitation, responses } = item;
  const stats = summarize(responses);
  const accent = invitation.styleOverrides?.primaryColor ?? invitation.templateId.styles.primaryColor;

  return (
    <Card className="dash-card">
      <div className="dash-card-accent" style={{ background: accent }} />
      <Card.Body className="p-4">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
          <div>
            <h2 className="h5 mb-1">{invitation.coupleNames}</h2>
            <p className="text-muted small mb-2">
              {formatLongDate(invitation.date)} · {invitation.venue}
            </p>
            <Badge bg="light" text="dark">
              {invitation.templateId.name}
            </Badge>
          </div>
          <div className="d-flex flex-wrap gap-2 align-items-start">
            <CopyLinkButton url={invitationUrl(invitation.slug)} size="sm" />
            <LinkButton to={`/i/${invitation.slug}`} size="sm" variant="outline-secondary">
              View
            </LinkButton>
          </div>
        </div>

        <Row xs={2} sm={4} className="g-2 mt-3">
          <Col><StatBox label="Responses" value={stats.total} /></Col>
          <Col><StatBox label="Attending" value={stats.attending} /></Col>
          <Col><StatBox label="Declined" value={stats.declined} /></Col>
          <Col><StatBox label="Total guests" value={stats.guests} /></Col>
        </Row>

        {responses.length > 0 ? (
          <>
            <Button
              variant="link"
              className="px-0 mt-3"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
            >
              {open ? "Hide responses ▲" : `Show responses (${responses.length}) ▼`}
            </Button>
            <Collapse in={open}>
              <div>
                <Table responsive hover size="sm" className="mt-2 mb-0 align-middle">
                  <thead>
                    <tr>
                      <th>Guest</th>
                      <th>Status</th>
                      <th>Guests</th>
                      <th>Meal</th>
                      <th>Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {responses.map((r) => (
                      <tr key={r._id}>
                        <td className="fw-semibold">{r.guestName}</td>
                        <td>
                          <Badge bg={r.attending ? "success" : "secondary"}>
                            {r.attending ? "Attending" : "Declined"}
                          </Badge>
                        </td>
                        <td>{r.attending ? r.guestCount : "–"}</td>
                        <td>{r.mealChoice ?? "–"}</td>
                        <td className="text-muted small">{r.message || "–"}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Collapse>
          </>
        ) : (
          <p className="text-muted small mt-3 mb-0">No responses yet. Share the link with your guests!</p>
        )}
      </Card.Body>
    </Card>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<InvitationWithResponses[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    // Load the host's invitations, then the responses of each one in parallel.
    api
      .getMyInvitations(user._id)
      .then((invitations) =>
        Promise.all(
          invitations.map(async (invitation) => ({
            invitation,
            responses: await api.getResponses(invitation._id),
          }))
        )
      )
      .then(setItems)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  const totals = summarize(items.flatMap((i) => i.responses));

  return (
    <Container className="py-4 py-md-5">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-3 mb-4">
        <div>
          <p className="eyebrow mb-1">Dashboard</p>
          <h1 className="section-title mb-0">My invitations</h1>
        </div>
        <LinkButton to="/editor">
          + New invitation
        </LinkButton>
      </div>

      {loading && <Loading text="Loading your invitations…" />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && items.length === 0 && (
        <Card className="form-card text-center">
          <Card.Body className="p-5">
            <h2 className="h5">You haven't created an invitation yet</h2>
            <p className="text-muted">Pick a design to get started.</p>
            <LinkButton to="/templates">
              Browse designs
            </LinkButton>
          </Card.Body>
        </Card>
      )}

      {items.length > 0 && (
        <>
          <Row xs={2} md={4} className="g-3 mb-4">
            <Col><StatBox label="Invitations" value={items.length} /></Col>
            <Col><StatBox label="Responses" value={totals.total} /></Col>
            <Col><StatBox label="Attending" value={totals.attending} /></Col>
            <Col><StatBox label="Total guests" value={totals.guests} /></Col>
          </Row>
          <div className="d-flex flex-column gap-4">
            {items.map((item) => (
              <InvitationCard key={item.invitation._id} item={item} />
            ))}
          </div>
        </>
      )}
    </Container>
  );
}

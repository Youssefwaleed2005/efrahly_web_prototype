# Efrahly – Web Prototype

A web app for creating **dynamic wedding invitations**. A host picks a design, fills in the details, and gets a shareable link. Guests open the link and RSVP, and the host tracks responses on a dashboard.

This is a university Web Programming project and a **prototype**: it implements one complete flow:

> create invitation → share link → guest RSVPs → host sees response on dashboard

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React + TypeScript (Vite), React Router, Bootstrap |
| Backend | Node.js + Express + TypeScript |
| Database | MongoDB Atlas + Mongoose |

## Project structure

```
client/   React frontend
server/   Express API
```

## Running locally

**Requirements:** Node.js (LTS) and a MongoDB Atlas connection string.

### 1. Backend

```bash
cd server
npm install
cp .env.example .env     # then put your real MONGO_URI in .env
npm run seed             # first time only: inserts the invitation templates
npm run dev
```

### 2. Frontend (in a second terminal)

```bash
cd client
npm install
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

## Pages

| Route | Page | Owner |
|---|---|---|
| `/` | Landing | Person B |
| `/templates` | Template gallery | Person B |
| `/i/:slug` | Live invitation + RSVP form | Person B |
| `/i/:slug/thanks` | RSVP thank-you | Person B |
| `/signup` | Sign up (form) | Person A |
| `/login` | Log in (form) | Person A |
| `/editor` | Invitation editor with live preview (form) | Person A |
| `/dashboard` | My invitations + RSVP stats | Person A |
| `/about` | About / pricing | Person A |

## API

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/users/register` | Create account (password hashed with bcrypt) |
| POST | `/api/users/login` | Log in |
| GET | `/api/templates` | List built-in templates |
| POST | `/api/invitations` | Create invitation, generates the link slug |
| GET | `/api/invitations?userId=` | Host's invitations |
| GET | `/api/invitations/slug/:slug` | Public invitation |
| GET | `/api/invitations/:id/responses` | RSVPs for one invitation |
| POST | `/api/responses` | Submit RSVP |

## Team

| Member | Responsibilities |
|---|---|
| Person A | Sign up, Log in, Invitation editor, Dashboard + their API routes |
| Person B | Landing, Template gallery, Live invitation + RSVP, Thank-you page + their API routes |

## Prototype limitations

- Templates are predefined seed data.
- Login checks a hashed password, but other API routes are not protected (no tokens/sessions).
- Sharing is a copy-link button; no email, payments, or drag-and-drop editor.

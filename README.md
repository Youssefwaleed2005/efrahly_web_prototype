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

## Team

| Member | Responsibilities |
|---|---|
| Person A | Sign up, Log in, Invitation editor, Dashboard + their API routes |
| Person B | Landing, Template gallery, Live invitation + RSVP, Thank-you page + their API routes |

## Prototype limitations

- Templates are predefined seed data.
- Login checks a hashed password, but other API routes are not protected (no tokens/sessions).
- Sharing is a copy-link button; no email, payments, or drag-and-drop editor.

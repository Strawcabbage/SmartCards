# archive/

The original hackathon code, kept here for reference. Nothing in this directory is built or deployed — the live app is the Next.js project at the repo root.

## Layout

- **`client/`** — original Create React App frontend ([Strawcabbage/SmartCards](https://github.com/Strawcabbage/SmartCards))
  - `src/`, `public/`, `README.md`, `.env`, `.gitignore` — the CRA app itself
  - `backend/` — small Node/Express proxy that called the OpenAI API on behalf of the client
  - `flashcards.db` — local SQLite snapshot from the hackathon
- **`server/`** — original Spring Boot REST server ([Strawcabbage/SmartCards_Server](https://github.com/Strawcabbage/SmartCards_Server))

## Credentials

All real keys, secrets, and tenant identifiers have been stripped and replaced with `<insert ... here>` placeholders:

- `client/.env` — Auth0 domain + client ID
- `client/backend/server.js` — OpenAI API key in the `Authorization` header

If you want to actually run the archived code, drop your own values into those placeholders. Otherwise treat this directory as read-only.

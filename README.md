# Client & Contact CRUD Assessment

Basic full-stack CRUD app built with:

- Node.js
- Express.js
- SQLite3
- EJS
- Plain CSS
- Vanilla JavaScript (minimal validation/tabs/confirm prompts)

## Setup

1. Install dependencies:
   - `npm install`
2. Initialize the database:
   - `npm run init-db`
3. Seed sample data:
   - `npm run seed`
4. Start the app:
   - `npm start`
5. Open:
   - [http://localhost:3000](http://localhost:3000)

## Quick demo flow (for assessment)

1. Open `Clients` (home redirects here) and confirm sorting by name.
2. Create a new client and test required + unique `client_code` validation.
3. Edit that client, open `Contacts` tab, link one or more existing contacts.
4. Unlink a contact and confirm the prompt appears.
5. Open `Contacts` and confirm sorting by surname then name.
6. Create a new contact and test required + email format + unique email validation.
7. Edit that contact, open `Client(s)` tab, link/unlink existing clients.
8. Verify list counts update correctly on both list pages.
9. Use **Delete** on a list row (confirm prompt) and confirm the row disappears.
10. Try invalid **contact** name/surname (digits-only or symbols) and confirm validation messages.

## Project structure

```text
binary-city-assessment/
  app.js
  package.json
  data.sqlite (created after init)
  controllers/
    clientController.js
    contactController.js
    validation.js
  models/
    db.js
    Client.js
    Contact.js
  routes/
    clients.js
    contacts.js
  scripts/
    init-db.js
    seed.js
  public/
    css/styles.css
    js/app.js
  views/
    clients/
      list.ejs
      form.ejs
    contacts/
      list.ejs
      form.ejs
```

## Design choices

- Kept an MVC-style layout (`routes`, `controllers`, `models`, `views`) for easy explanation.
- Used straightforward SQL queries with explicit ordering and indexes required by the assessment.
- Used server-side validation for correctness and small client-side checks for quick user feedback.
- Kept UI intentionally minimal: plain navigation, red section headings, standard bordered tables, simple tabs.
- Used standard form submissions for CRUD and link/unlink actions to keep behavior clear and reliable.

## Assumptions / notes

- **Contact** `Name` and `Surname` accept letters only (plus spaces, hyphens, apostrophes, periods). **Client** `Name` is slightly looser so typical company names still work (must include at least one letter; digits and limited punctuation allowed).
- **Delete** is available from list pages via `POST` with a browser confirm prompt; related `client_contacts` rows are removed by foreign-key cascade.
- No authentication is included, based on the requirement to avoid extra features unless required.
- Linking is available on both create and edit forms via multi-select and applied on `Save`.
- Unlink actions are available on edit pages where persisted links already exist.
- Empty-state messages on core required tables match the wording from the assessment spec.
- `npm run init-db` rebuilds schema by dropping/recreating tables (instead of deleting the DB file) to avoid file-lock issues on Windows.

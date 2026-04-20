const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbPath = path.join(__dirname, "..", "data.sqlite");

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run("PRAGMA foreign_keys = ON");
  db.run("DROP TABLE IF EXISTS client_contacts");
  db.run("DROP TABLE IF EXISTS contacts");
  db.run("DROP TABLE IF EXISTS clients");

  db.run(`
    CREATE TABLE clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      client_code TEXT NOT NULL UNIQUE COLLATE NOCASE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      surname TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE client_contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL,
      contact_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(client_id, contact_id),
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
      FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE
    )
  `);

  db.run("CREATE INDEX idx_clients_name ON clients(name)");
  db.run("CREATE INDEX idx_clients_client_code ON clients(client_code)");
  db.run("CREATE INDEX idx_contacts_surname ON contacts(surname)");
  db.run("CREATE INDEX idx_contacts_name ON contacts(name)");
  db.run("CREATE INDEX idx_contacts_email ON contacts(email)");
  db.run("CREATE INDEX idx_client_contacts_client_id ON client_contacts(client_id)");
  db.run("CREATE INDEX idx_client_contacts_contact_id ON client_contacts(contact_id)");
});

db.close((err) => {
  if (err) {
    console.error("Failed to initialize database:", err.message);
    process.exit(1);
    return;
  }
  console.log("Database initialized successfully.");
});

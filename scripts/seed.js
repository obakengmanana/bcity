const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbPath = path.join(__dirname, "..", "data.sqlite");
const db = new sqlite3.Database(dbPath);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(err) {
      if (err) {
        reject(err);
        return;
      }
      resolve(this);
    });
  });
}

async function seed() {
  await run("PRAGMA foreign_keys = ON");

  await run("DELETE FROM client_contacts");
  await run("DELETE FROM clients");
  await run("DELETE FROM contacts");

  const clientA = await run(
    "INSERT INTO clients(name, client_code) VALUES (?, ?)",
    ["Acme Corp", "ACM001"]
  );
  const clientB = await run(
    "INSERT INTO clients(name, client_code) VALUES (?, ?)",
    ["Blue Sky Ltd", "BSL002"]
  );
  const clientC = await run(
    "INSERT INTO clients(name, client_code) VALUES (?, ?)",
    ["Crestline Group", "CRG003"]
  );

  const contactA = await run(
    "INSERT INTO contacts(name, surname, email) VALUES (?, ?, ?)",
    ["John", "Adams", "john.adams@example.com"]
  );
  const contactB = await run(
    "INSERT INTO contacts(name, surname, email) VALUES (?, ?, ?)",
    ["Nina", "Barker", "nina.barker@example.com"]
  );
  const contactC = await run(
    "INSERT INTO contacts(name, surname, email) VALUES (?, ?, ?)",
    ["Sam", "Clark", "sam.clark@example.com"]
  );

  await run(
    "INSERT INTO client_contacts(client_id, contact_id) VALUES (?, ?)",
    [clientA.lastID, contactA.lastID]
  );
  await run(
    "INSERT INTO client_contacts(client_id, contact_id) VALUES (?, ?)",
    [clientA.lastID, contactB.lastID]
  );
  await run(
    "INSERT INTO client_contacts(client_id, contact_id) VALUES (?, ?)",
    [clientB.lastID, contactB.lastID]
  );
  await run(
    "INSERT INTO client_contacts(client_id, contact_id) VALUES (?, ?)",
    [clientC.lastID, contactC.lastID]
  );
}

seed()
  .then(() => {
    console.log("Seed data inserted successfully.");
    db.close();
  })
  .catch((err) => {
    console.error("Failed to seed database:", err.message);
    db.close();
    process.exit(1);
  });

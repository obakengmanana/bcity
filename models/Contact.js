const { all, get, run } = require("./db");

class Contact {
  static async getAllOrderedByFullName() {
    return all(
      `SELECT id, name, surname, email
       FROM contacts
       ORDER BY surname COLLATE NOCASE ASC, name COLLATE NOCASE ASC`
    );
  }

  static async getAllWithClientCount() {
    return all(
      `SELECT ct.id, ct.name, ct.surname, ct.email, COUNT(cc.id) AS client_count
       FROM contacts ct
       LEFT JOIN client_contacts cc ON cc.contact_id = ct.id
       GROUP BY ct.id
       ORDER BY ct.surname COLLATE NOCASE ASC, ct.name COLLATE NOCASE ASC`
    );
  }

  static async getById(id) {
    return get("SELECT * FROM contacts WHERE id = ?", [id]);
  }

  static async getByEmail(email, excludeId = null) {
    if (excludeId) {
      return get("SELECT * FROM contacts WHERE LOWER(email) = LOWER(?) AND id != ?", [email, excludeId]);
    }
    return get("SELECT * FROM contacts WHERE LOWER(email) = LOWER(?)", [email]);
  }

  static async create({ name, surname, email }) {
    return run(
      "INSERT INTO contacts(name, surname, email, created_at, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
      [name, surname, email]
    );
  }

  static async update(id, { name, surname, email }) {
    return run(
      "UPDATE contacts SET name = ?, surname = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [name, surname, email, id]
    );
  }

  static async getLinkedClients(contactId) {
    return all(
      `SELECT c.id, c.name, c.client_code
       FROM clients c
       INNER JOIN client_contacts cc ON cc.client_id = c.id
       WHERE cc.contact_id = ?
       ORDER BY c.name COLLATE NOCASE ASC`,
      [contactId]
    );
  }

  static async getAvailableClients(contactId) {
    return all(
      `SELECT c.id, c.name, c.client_code
       FROM clients c
       WHERE c.id NOT IN (
         SELECT client_id FROM client_contacts WHERE contact_id = ?
       )
       ORDER BY c.name COLLATE NOCASE ASC`,
      [contactId]
    );
  }

  static async linkClients(contactId, clientIds = []) {
    for (const clientId of clientIds) {
      await run(
        "INSERT OR IGNORE INTO client_contacts(client_id, contact_id, created_at) VALUES (?, ?, CURRENT_TIMESTAMP)",
        [clientId, contactId]
      );
    }
  }

  static async unlinkClient(contactId, clientId) {
    return run("DELETE FROM client_contacts WHERE contact_id = ? AND client_id = ?", [contactId, clientId]);
  }

  static async deleteById(id) {
    return run("DELETE FROM contacts WHERE id = ?", [id]);
  }
}

module.exports = Contact;

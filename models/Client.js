const { all, get, run } = require("./db");

class Client {
  static async getAllOrderedByName() {
    return all(
      `SELECT id, name, client_code
       FROM clients
       ORDER BY name COLLATE NOCASE ASC`
    );
  }

  static async getAllWithContactCount() {
    return all(
      `SELECT c.id, c.name, c.client_code, COUNT(cc.id) AS contact_count
       FROM clients c
       LEFT JOIN client_contacts cc ON cc.client_id = c.id
       GROUP BY c.id
       ORDER BY c.name COLLATE NOCASE ASC`
    );
  }

  static async getById(id) {
    return get("SELECT * FROM clients WHERE id = ?", [id]);
  }

  static async getByCode(clientCode, excludeId = null) {
    if (excludeId) {
      return get("SELECT * FROM clients WHERE LOWER(client_code) = LOWER(?) AND id != ?", [clientCode, excludeId]);
    }
    return get("SELECT * FROM clients WHERE LOWER(client_code) = LOWER(?)", [clientCode]);
  }

  static async create({ name, clientCode }) {
    return run(
      "INSERT INTO clients(name, client_code, created_at, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
      [name, clientCode]
    );
  }

  static async update(id, { name, clientCode }) {
    return run(
      "UPDATE clients SET name = ?, client_code = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [name, clientCode, id]
    );
  }

  static async getLinkedContacts(clientId) {
    return all(
      `SELECT ct.id, ct.name, ct.surname, ct.email
       FROM contacts ct
       INNER JOIN client_contacts cc ON cc.contact_id = ct.id
       WHERE cc.client_id = ?
       ORDER BY ct.surname COLLATE NOCASE ASC, ct.name COLLATE NOCASE ASC`,
      [clientId]
    );
  }

  static async getAvailableContacts(clientId) {
    return all(
      `SELECT ct.id, ct.name, ct.surname, ct.email
       FROM contacts ct
       WHERE ct.id NOT IN (
         SELECT contact_id FROM client_contacts WHERE client_id = ?
       )
       ORDER BY ct.surname COLLATE NOCASE ASC, ct.name COLLATE NOCASE ASC`,
      [clientId]
    );
  }

  static async linkContacts(clientId, contactIds = []) {
    for (const contactId of contactIds) {
      await run(
        "INSERT OR IGNORE INTO client_contacts(client_id, contact_id, created_at) VALUES (?, ?, CURRENT_TIMESTAMP)",
        [clientId, contactId]
      );
    }
  }

  static async unlinkContact(clientId, contactId) {
    return run("DELETE FROM client_contacts WHERE client_id = ? AND contact_id = ?", [clientId, contactId]);
  }

  static async deleteById(id) {
    return run("DELETE FROM clients WHERE id = ?", [id]);
  }
}

module.exports = Client;

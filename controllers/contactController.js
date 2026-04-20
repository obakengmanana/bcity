const Contact = require("../models/Contact");
const Client = require("../models/Client");
const { isValidEmail, isValidPersonName } = require("./validation");

function normalizeToArray(value) {
  if (!value) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

async function renderContactForm(res, options) {
  const { title, action, contact, errors = [], activeTab = "general" } = options;
  const safeContact = contact || { id: null, name: "", surname: "", email: "" };
  const linkedClients = safeContact.id ? await Contact.getLinkedClients(safeContact.id) : [];
  const availableClients = safeContact.id
    ? await Contact.getAvailableClients(safeContact.id)
    : await Client.getAllOrderedByName();
  const existingEmails = (await Contact.getAllOrderedByFullName())
    .filter((item) => item.id !== safeContact.id)
    .map((item) => item.email.toLowerCase());

  res.render("contacts/form", {
    title,
    action,
    contact: safeContact,
    errors,
    activeTab,
    linkedClients,
    availableClients,
    existingEmails
  });
}

exports.list = async (req, res, next) => {
  try {
    const contacts = await Contact.getAllWithClientCount();
    res.render("contacts/list", { title: "Contacts", contacts });
  } catch (err) {
    next(err);
  }
};

exports.showCreate = async (req, res, next) => {
  try {
    await renderContactForm(res, {
      title: "Create contact",
      action: "/contacts/create",
      contact: { name: "", surname: "", email: "" }
    });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();
    const surname = (req.body.surname || "").trim();
    const email = (req.body.email || "").trim();
    const errors = [];

    if (!name) {
      errors.push("Name is required.");
    } else if (!isValidPersonName(name)) {
      errors.push("Name must use letters only. Spaces, hyphens, apostrophes, and periods are allowed.");
    }
    if (!surname) {
      errors.push("Surname is required.");
    } else if (!isValidPersonName(surname)) {
      errors.push("Surname must use letters only. Spaces, hyphens, apostrophes, and periods are allowed.");
    }
    if (!email) {
      errors.push("Email address is required.");
    } else if (!isValidEmail(email)) {
      errors.push("Email address must be valid.");
    }

    if (email) {
      const duplicate = await Contact.getByEmail(email);
      if (duplicate) {
        errors.push("Email address must be unique.");
      }
    }

    if (errors.length > 0) {
      await renderContactForm(res, {
        title: "Create contact",
        action: "/contacts/create",
        contact: { name, surname, email },
        errors,
        activeTab: "general"
      });
      return;
    }

    const result = await Contact.create({ name, surname, email });
    const selectedClientIds = normalizeToArray(req.body.client_ids).map(Number).filter(Boolean);
    await Contact.linkClients(result.lastID, selectedClientIds);
    res.redirect("/contacts");
  } catch (err) {
    next(err);
  }
};

exports.showEdit = async (req, res, next) => {
  try {
    const contact = await Contact.getById(req.params.id);
    if (!contact) {
      res.status(404).send("Contact not found.");
      return;
    }

    await renderContactForm(res, {
      title: "Edit contact",
      action: `/contacts/${contact.id}/edit`,
      contact,
      activeTab: req.query.tab === "clients" ? "clients" : "general"
    });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existingContact = await Contact.getById(id);
    if (!existingContact) {
      res.status(404).send("Contact not found.");
      return;
    }

    const name = (req.body.name || "").trim();
    const surname = (req.body.surname || "").trim();
    const email = (req.body.email || "").trim();
    const errors = [];

    if (!name) {
      errors.push("Name is required.");
    } else if (!isValidPersonName(name)) {
      errors.push("Name must use letters only. Spaces, hyphens, apostrophes, and periods are allowed.");
    }
    if (!surname) {
      errors.push("Surname is required.");
    } else if (!isValidPersonName(surname)) {
      errors.push("Surname must use letters only. Spaces, hyphens, apostrophes, and periods are allowed.");
    }
    if (!email) {
      errors.push("Email address is required.");
    } else if (!isValidEmail(email)) {
      errors.push("Email address must be valid.");
    }

    if (email) {
      const duplicate = await Contact.getByEmail(email, id);
      if (duplicate) {
        errors.push("Email address must be unique.");
      }
    }

    if (errors.length > 0) {
      await renderContactForm(res, {
        title: "Edit contact",
        action: `/contacts/${id}/edit`,
        contact: { id, name, surname, email },
        errors,
        activeTab: "general"
      });
      return;
    }

    await Contact.update(id, { name, surname, email });
    const selectedClientIds = normalizeToArray(req.body.client_ids).map(Number).filter(Boolean);
    await Contact.linkClients(id, selectedClientIds);
    res.redirect(`/contacts/${id}/edit?tab=clients`);
  } catch (err) {
    next(err);
  }
};

exports.unlinkClient = async (req, res, next) => {
  try {
    const contactId = Number(req.params.id);
    const clientId = Number(req.params.clientId);
    await Contact.unlinkClient(contactId, clientId);
    res.redirect(`/contacts/${contactId}/edit?tab=clients`);
  } catch (err) {
    next(err);
  }
};

exports.destroy = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      res.status(404).send("Contact not found.");
      return;
    }
    const existing = await Contact.getById(id);
    if (!existing) {
      res.status(404).send("Contact not found.");
      return;
    }
    await Contact.deleteById(id);
    res.redirect("/contacts");
  } catch (err) {
    next(err);
  }
};

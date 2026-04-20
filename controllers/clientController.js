const Client = require("../models/Client");
const Contact = require("../models/Contact");
const { isValidClientName } = require("./validation");

function normalizeToArray(value) {
  if (!value) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

async function renderClientForm(res, options) {
  const { title, action, client, errors = [], activeTab = "general" } = options;
  const safeClient = client || { id: null, name: "", client_code: "" };
  const linkedContacts = safeClient.id ? await Client.getLinkedContacts(safeClient.id) : [];
  const availableContacts = safeClient.id
    ? await Client.getAvailableContacts(safeClient.id)
    : await Contact.getAllOrderedByFullName();
  const existingClientCodes = (await Client.getAllOrderedByName())
    .filter((item) => item.id !== safeClient.id)
    .map((item) => item.client_code);

  res.render("clients/form", {
    title,
    action,
    client: safeClient,
    errors,
    activeTab,
    linkedContacts,
    availableContacts,
    existingClientCodes
  });
}

exports.list = async (req, res, next) => {
  try {
    const clients = await Client.getAllWithContactCount();
    res.render("clients/list", { title: "Clients", clients });
  } catch (err) {
    next(err);
  }
};

exports.showCreate = async (req, res, next) => {
  try {
    await renderClientForm(res, {
      title: "Create client",
      action: "/clients/create",
      client: { name: "", client_code: "" }
    });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();
    const clientCode = (req.body.client_code || "").trim();
    const errors = [];

    if (!name) {
      errors.push("Name is required.");
    } else if (!isValidClientName(name)) {
      errors.push(
        "Name must include at least one letter and may use letters, numbers, spaces, and limited punctuation (.'()-&,)."
      );
    }
    if (!clientCode) {
      errors.push("Client code is required.");
    }

    if (clientCode) {
      const duplicate = await Client.getByCode(clientCode);
      if (duplicate) {
        errors.push("Client code must be unique.");
      }
    }

    if (errors.length > 0) {
      await renderClientForm(res, {
        title: "Create client",
        action: "/clients/create",
        client: { name, client_code: clientCode },
        errors,
        activeTab: "general"
      });
      return;
    }

    const result = await Client.create({ name, clientCode });
    const selectedContactIds = normalizeToArray(req.body.contact_ids).map(Number).filter(Boolean);
    await Client.linkContacts(result.lastID, selectedContactIds);
    res.redirect("/clients");
  } catch (err) {
    next(err);
  }
};

exports.showEdit = async (req, res, next) => {
  try {
    const client = await Client.getById(req.params.id);
    if (!client) {
      res.status(404).send("Client not found.");
      return;
    }

    await renderClientForm(res, {
      title: "Edit client",
      action: `/clients/${client.id}/edit`,
      client,
      activeTab: exports.getTab(req)
    });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existingClient = await Client.getById(id);
    if (!existingClient) {
      res.status(404).send("Client not found.");
      return;
    }

    const name = (req.body.name || "").trim();
    const clientCode = (req.body.client_code || "").trim();
    const errors = [];

    if (!name) {
      errors.push("Name is required.");
    } else if (!isValidClientName(name)) {
      errors.push(
        "Name must include at least one letter and may use letters, numbers, spaces, and limited punctuation (.'()-&,)."
      );
    }
    if (!clientCode) {
      errors.push("Client code is required.");
    }

    if (clientCode) {
      const duplicate = await Client.getByCode(clientCode, id);
      if (duplicate) {
        errors.push("Client code must be unique.");
      }
    }

    if (errors.length > 0) {
      await renderClientForm(res, {
        title: "Edit client",
        action: `/clients/${id}/edit`,
        client: { id, name, client_code: clientCode },
        errors,
        activeTab: "general"
      });
      return;
    }

    await Client.update(id, { name, clientCode });
    const selectedContactIds = normalizeToArray(req.body.contact_ids).map(Number).filter(Boolean);
    await Client.linkContacts(id, selectedContactIds);
    res.redirect(`/clients/${id}/edit?tab=contacts`);
  } catch (err) {
    next(err);
  }
};

exports.unlinkContact = async (req, res, next) => {
  try {
    const clientId = Number(req.params.id);
    const contactId = Number(req.params.contactId);
    await Client.unlinkContact(clientId, contactId);
    res.redirect(`/clients/${clientId}/edit?tab=contacts`);
  } catch (err) {
    next(err);
  }
};

exports.destroy = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      res.status(404).send("Client not found.");
      return;
    }
    const existing = await Client.getById(id);
    if (!existing) {
      res.status(404).send("Client not found.");
      return;
    }
    await Client.deleteById(id);
    res.redirect("/clients");
  } catch (err) {
    next(err);
  }
};

exports.getTab = (req) => {
  return req.query.tab === "contacts" ? "contacts" : "general";
};

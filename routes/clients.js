const express = require("express");
const clientController = require("../controllers/clientController");

const router = express.Router();

router.get("/", clientController.list);
router.get("/create", clientController.showCreate);
router.post("/create", clientController.create);
router.post("/:id/delete", clientController.destroy);
router.get("/:id/edit", clientController.showEdit);
router.post("/:id/edit", clientController.update);
router.post("/:id/contacts/:contactId/unlink", clientController.unlinkContact);

module.exports = router;

const express = require("express");
const contactController = require("../controllers/contactController");

const router = express.Router();

router.get("/", contactController.list);
router.get("/create", contactController.showCreate);
router.post("/create", contactController.create);
router.post("/:id/delete", contactController.destroy);
router.get("/:id/edit", contactController.showEdit);
router.post("/:id/edit", contactController.update);
router.post("/:id/clients/:clientId/unlink", contactController.unlinkClient);

module.exports = router;

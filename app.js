const express = require("express");
const path = require("path");

const clientRoutes = require("./routes/clients");
const contactRoutes = require("./routes/contacts");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.redirect("/clients");
});

app.use("/clients", clientRoutes);
app.use("/contacts", contactRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("An unexpected error occurred.");
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

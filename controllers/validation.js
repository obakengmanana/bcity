function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/** Contact (or person) name: letters only, plus spaces, hyphens, apostrophes, periods. No digits. */
function isValidPersonName(value) {
  if (!value || typeof value !== "string") {
    return false;
  }
  const s = value.trim();
  if (s.length < 1 || s.length > 120) {
    return false;
  }
  return /^[\p{L}][\p{L}\s'\-.]*$/u.test(s);
}

/** Client / organisation name: must include at least one letter; allows digits and common punctuation. */
function isValidClientName(value) {
  if (!value || typeof value !== "string") {
    return false;
  }
  const s = value.trim();
  if (s.length < 1 || s.length > 200) {
    return false;
  }
  return /^(?=.*\p{L})[\p{L}\p{N}\s'\-.(),&]+$/u.test(s);
}

module.exports = {
  isValidEmail,
  isValidPersonName,
  isValidClientName
};

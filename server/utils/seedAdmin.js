const bcrypt     = require("bcryptjs");
const { Users }  = require("./store");

async function seedAdmin() {
  const email    = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name     = process.env.ADMIN_NAME || "Admin";

  if (!email || !password) {
    console.warn("[seed] ADMIN_EMAIL or ADMIN_PASSWORD not set — skipping.");
    return;
  }

  const existing = await Users.hasAdmin();
  if (existing) {
    console.log(`[seed] Admin already exists: ${existing.email || existing.name}`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await Users.create({ name, email: email.toLowerCase().trim(), passwordHash, role: "admin" });
  console.log(`[seed] ✓ Admin created: ${email}`);
}

module.exports = { seedAdmin };

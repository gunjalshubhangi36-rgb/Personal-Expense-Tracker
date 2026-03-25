const bcrypt = require("bcryptjs");
const User = require("../models/User");

const DEFAULT_ADMIN = {
  name: "Admin",
  email: process.env.ADMIN_EMAIL || "admin@expense.com",
  password: process.env.ADMIN_PASSWORD || "Admin@123",
  phone: "",
  currency: "INR",
  role: "ADMIN"
};

const seedDefaultAdmin = async () => {
  const email = DEFAULT_ADMIN.email.toLowerCase();

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== "ADMIN") {
      existing.role = "ADMIN";
      await existing.save();
    }
    return;
  }

  const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN.password, 10);

  await User.create({
    name: DEFAULT_ADMIN.name,
    email,
    password: hashedPassword,
    phone: DEFAULT_ADMIN.phone,
    currency: DEFAULT_ADMIN.currency,
    role: DEFAULT_ADMIN.role
  });

  console.log(`Default admin ready: ${email}`);
};

module.exports = seedDefaultAdmin;

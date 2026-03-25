require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const seedDefaultAdmin = require("./config/seedDefaultAdmin");
const seedDefaultCategories = require("./config/seedDefaultCategories");

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  await seedDefaultAdmin();
  await seedDefaultCategories();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})();

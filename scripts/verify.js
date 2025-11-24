const bcrypt = require("bcryptjs");

const password = "Admin@123";
const hash = "$2b$10$2YSEyCLTZSIG1dsqureMEu1LbBAgLlLXfu9uF2iW/pCvpA6r5H99G";

bcrypt
  .compare(password, hash)
  .then((result) => {
    console.log("Matches:", result);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


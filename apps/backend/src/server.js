require("dotenv").config();
const app = require("./app");
const { close } = require("./db");

const PORT = Number(process.env.PORT || 4000);

const server = app.listen(PORT, () => {
  console.log(`Todo API listening on port ${PORT}`);
});

async function gracefulShutdown(signal) {
  console.log(`Received ${signal}. Shutting down...`);
  server.close(async () => {
    await close();
    process.exit(0);
  });
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

const { connectToDatabase } = require("../database");
const app = require("../server");

let databaseReady;

async function prepareDatabase() {
  if (!databaseReady) {
    databaseReady = connectToDatabase().catch((error) => {
      databaseReady = undefined;
      throw error;
    });
  }
  return databaseReady;
}

module.exports = async (request, response) => {
  try {
    await prepareDatabase();
  } catch (error) {
    console.error("Vercel database connection failed:", error.name);
  }
  return app(request, response);
};

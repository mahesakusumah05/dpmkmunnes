const { connectToDatabase } = require("../database");
const app = require("../server");
const serverless = require("serverless-http");

const expressHandler = serverless(app);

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
  response.setHeader("Cache-Control", "no-store");
  const requestUrl = new URL(request.url, "https://vercel.local");
  if (requestUrl.pathname === "/api/debug") {
    return response.status(200).json({
      runtime: "node",
      databaseConfigured: Boolean(process.env.MONGODB_URI),
      databaseNameConfigured: Boolean(process.env.MONGODB_DB),
      resetCodeConfigured: Boolean(process.env.ADMIN_PASSWORD_RESET_CODE),
    });
  }
  try {
    await prepareDatabase();
  } catch (error) {
    console.error("Vercel database connection failed:", error.name || error.message);
  }
  try {
    return await expressHandler(request, response);
  } catch (error) {
    console.error("Vercel Express handler failed:", error.name || error.message);
    if (!response.headersSent) {
      return response.status(500).json({ error: "Layanan sementara tidak tersedia." });
    }
  }
};

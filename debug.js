module.exports = (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  return response.status(200).json({
    runtime: "node",
    databaseConfigured: Boolean(process.env.MONGODB_URI),
    databaseNameConfigured: Boolean(process.env.MONGODB_DB),
    resetCodeConfigured: Boolean(process.env.ADMIN_PASSWORD_RESET_CODE),
  });
};

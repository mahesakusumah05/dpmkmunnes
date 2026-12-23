function createApiGatewayEvent(event, context) {
  const headers = Object.fromEntries(
    Object.entries(event.headers || {}).map(([name, value]) => [name.toLowerCase(), value]),
  );
  const rawUrl = typeof event.rawUrl === "string" ? new URL(event.rawUrl) : null;
  if (!headers["x-forwarded-proto"] && rawUrl) {
    headers["x-forwarded-proto"] = rawUrl.protocol.slice(0, -1);
  }
  const forwardedIp = headers["x-nf-client-connection-ip"];
  const sourceIp =
    (typeof context.ip === "string" && context.ip) ||
    (typeof forwardedIp === "string" && forwardedIp) ||
    "unknown";

  return {
    version: "2.0",
    rawPath: event.path || rawUrl?.pathname || "/",
    rawQueryString: event.rawQuery || rawUrl?.search.slice(1) || "",
    headers,
    cookies: headers.cookie ? [headers.cookie] : [],
    body: event.body,
    isBase64Encoded: event.isBase64Encoded === true,
    requestPath: event.path,
    requestContext: {
      http: {
        method: event.httpMethod || "GET",
        sourceIp,
      },
    },
  };
}

module.exports = { createApiGatewayEvent };

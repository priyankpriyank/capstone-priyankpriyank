const request = require("supertest");
const app = require("../src/app");

describe("Security Headers & Safe Error Handling (Week 11, NFR 1.1 & NFR 2.2)", () => {
  test("sets OWASP-recommended security headers and hides X-Powered-By", async () => {
    const res = await request(app).get("/api/health");

    expect(res.statusCode).toBe(200);
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("DENY");
    expect(res.headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(res.headers["content-security-policy"]).toContain("default-src 'self'");
  });

  test("returns clean 404 JSON for unknown API routes without leaking paths (NFR 1.1)", async () => {
    const res = await request(app).get("/api/does-not-exist");

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/does not exist/i);
    expect(JSON.stringify(res.body)).not.toMatch(/stack|C:\\|\/src\//i);
  });

  test("handles malformed JSON cleanly without exposing stack trace (NFR 1.1)", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{ bad json ");

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid json/i);
    expect(res.body.stack).toBeUndefined();
  });
});

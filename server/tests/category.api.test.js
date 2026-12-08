const request = require("supertest");
const bcrypt = require("bcrypt");
const app = require("../src/app");
const pool = require("../src/config/database");

describe("Category Administration API Endpoints (/api/admin/categories & /api/categories)", () => {
  const ts = Date.now();
  const adminEmail = `cat-admin-${ts}@example.com`;
  const userEmail = `cat-user-${ts}@example.com`;
  const password = "P@ssword123!";
  const initialCatName = `TestCat_${ts}`;
  const renamedCatName = `RenamedCat_${ts}`;

  let adminUserId = null;
  let regularUserId = null;
  let adminCookie = null;
  let userCookie = null;
  let createdCategoryId = null;

  beforeAll(async () => {
    const hash = await bcrypt.hash(password, 12);

    const adminRes = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, account_status)
       VALUES ('Category Admin', $1, $2, 'Admin', 'active')
       RETURNING user_id`,
      [adminEmail, hash]
    );
    adminUserId = adminRes.rows[0].user_id;

    const userRes = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, account_status)
       VALUES ('Regular Seller', $1, $2, 'User', 'active')
       RETURNING user_id`,
      [userEmail, hash]
    );
    regularUserId = userRes.rows[0].user_id;

    const adminLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: adminEmail, password });
    adminCookie = adminLogin.headers["set-cookie"];

    const userLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: userEmail, password });
    userCookie = userLogin.headers["set-cookie"];
  });

  afterAll(async () => {
    if (createdCategoryId) {
      await pool.query("DELETE FROM categories WHERE category_id = $1", [createdCategoryId]);
    }
    await pool.query("DELETE FROM users WHERE user_id IN ($1, $2)", [adminUserId, regularUserId]);
    await pool.end();
  });

  test("API-C01: rejects non-admin user from category admin endpoints (403, Req 1.5)", async () => {
    const res = await request(app)
      .post("/api/admin/categories")
      .set("Cookie", userCookie)
      .send({ categoryName: initialCatName });

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test("API-C02: admin can create a new category (Req 6.6)", async () => {
    const res = await request(app)
      .post("/api/admin/categories")
      .set("Cookie", adminCookie)
      .send({ categoryName: initialCatName });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.category.category_name).toBe(initialCatName);
    expect(res.body.category.active).toBe(true);

    createdCategoryId = res.body.category.category_id;
  });

  test("API-C03: rejects duplicate category name (409)", async () => {
    const res = await request(app)
      .post("/api/admin/categories")
      .set("Cookie", adminCookie)
      .send({ categoryName: initialCatName.toLowerCase() });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test("API-C04: admin can rename an existing category (Req 6.7)", async () => {
    const res = await request(app)
      .put(`/api/admin/categories/${createdCategoryId}`)
      .set("Cookie", adminCookie)
      .send({ categoryName: renamedCatName });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.category.category_name).toBe(renamedCatName);
  });

  test("API-C05: admin can deactivate a category (Req 6.8)", async () => {
    const res = await request(app)
      .patch(`/api/admin/categories/${createdCategoryId}/status`)
      .set("Cookie", adminCookie)
      .send({ active: false });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.category.active).toBe(false);
  });

  test("API-C06: deactivated category is excluded from public GET /api/categories (Req 6.8)", async () => {
    const res = await request(app).get("/api/categories");

    expect(res.statusCode).toBe(200);
    const found = res.body.categories.find(
      (c) => Number(c.category_id) === Number(createdCategoryId)
    );
    expect(found).toBeUndefined();
  });

  test("API-C07: creating a listing with a deactivated category is blocked with 400 (Req 6.8)", async () => {
    const res = await request(app)
      .post("/api/listings")
      .set("Cookie", userCookie)
      .send({
        title: "Blocked Deactivated Cat Item",
        description: "Should fail because category is deactivated",
        price: 50.0,
        categoryId: createdCategoryId,
        photos: ["/uploads/sample.jpg"]
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid or currently inactive/i);
  });

  test("API-C08: admin GET /api/admin/categories still sees deactivated categories", async () => {
    const res = await request(app)
      .get("/api/admin/categories")
      .set("Cookie", adminCookie);

    expect(res.statusCode).toBe(200);
    const found = res.body.categories.find(
      (c) => Number(c.category_id) === Number(createdCategoryId)
    );
    expect(found).toBeDefined();
    expect(found.active).toBe(false);
  });

  test("API-C09: admin can reactivate a deactivated category", async () => {
    const res = await request(app)
      .patch(`/api/admin/categories/${createdCategoryId}/status`)
      .set("Cookie", adminCookie)
      .send({ active: true });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.category.active).toBe(true);
  });
});

const request = require("supertest");
const bcrypt = require("bcrypt");
const app = require("../src/app");
const pool = require("../src/config/database");

describe("Listings Search, Filter & Sort API Queries (Req 7.1, 7.2, 7.3, NFR 2.1)", () => {
  const ts = Date.now();
  const sellerEmail = `query-seller-${ts}@example.com`;
  const tag = `QTag${ts}`;
  let sellerId = null;
  let catAId = null;
  let catBId = null;
  const createdListingIds = [];

  beforeAll(async () => {
    const hash = await bcrypt.hash("P@ssword123!", 12);
    const userRes = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, account_status)
       VALUES ('Query Test Seller', $1, $2, 'User', 'active')
       RETURNING user_id`,
      [sellerEmail, hash]
    );
    sellerId = userRes.rows[0].user_id;

    const catARes = await pool.query(
      `INSERT INTO categories (category_name, active) VALUES ($1, true) RETURNING category_id`,
      [`QueryCatA_${ts}`]
    );
    catAId = catARes.rows[0].category_id;

    const catBRes = await pool.query(
      `INSERT INTO categories (category_name, active) VALUES ($1, true) RETURNING category_id`,
      [`QueryCatB_${ts}`]
    );
    catBId = catBRes.rows[0].category_id;

    // Insert 3 active listings with distinct prices, categories, and timestamps
    const items = [
      { title: `${tag} Budget Keyboard`, price: 30.0, cat: catAId, offset: "3 hours" },
      { title: `${tag} Premium Monitor`, price: 450.0, cat: catAId, offset: "2 hours" },
      { title: `${tag} Winter Jacket`, price: 120.0, cat: catBId, offset: "1 hour" }
    ];

    for (const item of items) {
      const res = await pool.query(
        `INSERT INTO listings (owner_user_id, title, description, price, category_id, status, created_at)
         VALUES ($1, $2, 'Query test item', $3, $4, 'active', NOW() - $5::interval)
         RETURNING listing_id`,
        [sellerId, item.title, item.price, item.cat, item.offset]
      );
      createdListingIds.push(res.rows[0].listing_id);
    }
  });

  afterAll(async () => {
    if (createdListingIds.length > 0) {
      await pool.query("DELETE FROM listings WHERE listing_id = ANY($1::bigint[])", [
        createdListingIds
      ]);
    }
    await pool.query("DELETE FROM categories WHERE category_id IN ($1, $2)", [catAId, catBId]);
    await pool.query("DELETE FROM users WHERE user_id = $1", [sellerId]);
    await pool.end();
  });

  test("API-Q01: searches listings by title case-insensitively (Req 7.1)", async () => {
    const res = await request(app).get(
      `/api/listings?search=${encodeURIComponent(tag.toLowerCase() + " premium monitor")}`
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.listings.length).toBe(1);
    expect(res.body.listings[0].title).toBe(`${tag} Premium Monitor`);
  });

  test("API-Q02: filters listings by category_id (Req 7.2)", async () => {
    const res = await request(app).get(
      `/api/listings?search=${encodeURIComponent(tag)}&category=${catBId}`
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.listings.length).toBe(1);
    expect(res.body.listings[0].title).toBe(`${tag} Winter Jacket`);
  });

  test("API-Q03: sorts listings by price ascending (Req 7.3)", async () => {
    const res = await request(app).get(
      `/api/listings?search=${encodeURIComponent(tag)}&sort=price_asc`
    );

    expect(res.statusCode).toBe(200);
    const prices = res.body.listings.map((l) => Number(l.price));
    expect(prices).toEqual([30, 120, 450]);
  });

  test("API-Q04: sorts listings by price descending (Req 7.3)", async () => {
    const res = await request(app).get(
      `/api/listings?search=${encodeURIComponent(tag)}&sort=price_desc`
    );

    expect(res.statusCode).toBe(200);
    const prices = res.body.listings.map((l) => Number(l.price));
    expect(prices).toEqual([450, 120, 30]);
  });

  test("API-Q05: sorts listings by created date newest & oldest (Req 7.3)", async () => {
    const newestRes = await request(app).get(
      `/api/listings?search=${encodeURIComponent(tag)}&sort=newest`
    );
    expect(newestRes.statusCode).toBe(200);
    expect(newestRes.body.listings[0].title).toBe(`${tag} Winter Jacket`);

    const oldestRes = await request(app).get(
      `/api/listings?search=${encodeURIComponent(tag)}&sort=oldest`
    );
    expect(oldestRes.statusCode).toBe(200);
    expect(oldestRes.body.listings[0].title).toBe(`${tag} Budget Keyboard`);
  });

  test("API-Q06: resists SQL injection in search, category, and sort parameters (NFR 2.1)", async () => {
    const res = await request(app).get(
      `/api/listings?search=${encodeURIComponent("' OR '1'='1")}&category=1;DROP TABLE listings;--&sort=price;DROP TABLE users`
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.listings)).toBe(true);
  });
});

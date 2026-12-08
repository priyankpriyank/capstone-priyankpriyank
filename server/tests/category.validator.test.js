const {
  validateCategoryName,
  validateCategoryStatus
} = require("../src/validators/category.validator");

describe("Category Validator (Req 6.6, 6.7, 6.8)", () => {
  test("accepts a valid category name and trims whitespace", () => {
    const res = validateCategoryName("  Automotive & Parts  ");
    expect(res.isValid).toBe(true);
    expect(res.errors).toEqual({});
    expect(res.sanitizedName).toBe("Automotive & Parts");
  });

  test("rejects empty or whitespace-only category name", () => {
    const res = validateCategoryName("   ");
    expect(res.isValid).toBe(false);
    expect(res.errors.categoryName).toBe("Category name is required");
  });

  test("rejects category name shorter than 2 characters", () => {
    const res = validateCategoryName("A");
    expect(res.isValid).toBe(false);
    expect(res.errors.categoryName).toBe("Category name must be at least 2 characters long");
  });

  test("rejects category name longer than 60 characters", () => {
    const res = validateCategoryName("A".repeat(61));
    expect(res.isValid).toBe(false);
    expect(res.errors.categoryName).toBe("Category name must not exceed 60 characters");
  });

  test("rejects category name containing HTML tags (XSS guard, NFR 2.2)", () => {
    const res = validateCategoryName("<script>alert(1)</script>");
    expect(res.isValid).toBe(false);
    expect(res.errors.categoryName).toMatch(/HTML angle brackets/i);
  });

  test("validates boolean active status properly", () => {
    expect(validateCategoryStatus(true).isValid).toBe(true);
    expect(validateCategoryStatus(false).isValid).toBe(true);
    expect(validateCategoryStatus("false").isValid).toBe(false);
    expect(validateCategoryStatus(null).isValid).toBe(false);
  });
});

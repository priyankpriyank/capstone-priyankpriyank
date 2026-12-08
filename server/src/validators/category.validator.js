/**
 * Validator for Category Administration (Req 6.6, 6.7, 6.8)
 */

function validateCategoryName(categoryName) {
  const errors = {};

  if (typeof categoryName !== "string" || !categoryName.trim()) {
    errors.categoryName = "Category name is required";
  } else {
    const trimmed = categoryName.trim();
    if (trimmed.length < 2) {
      errors.categoryName = "Category name must be at least 2 characters long";
    } else if (trimmed.length > 60) {
      errors.categoryName = "Category name must not exceed 60 characters";
    } else if (/[<>]/.test(trimmed)) {
      errors.categoryName = "Category name cannot contain HTML angle brackets";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitizedName: typeof categoryName === "string" ? categoryName.trim() : ""
  };
}

function validateCategoryStatus(active) {
  const errors = {};

  if (typeof active !== "boolean") {
    errors.active = "Active status must be a boolean (true or false)";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

module.exports = {
  validateCategoryName,
  validateCategoryStatus
};

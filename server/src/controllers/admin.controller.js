const pool = require("../config/database");
const {
  validateCategoryName,
  validateCategoryStatus
} = require("../validators/category.validator");

/**
 * Controller: Admin Moderation
 * Covers Requirements:
 * - 6.1: View all user accounts
 * - 6.2: Deactivate a user account
 * - 6.3: Ban a user account
 * - 6.4: View all listings
 * - 6.5: Delete any listing
 * - 1.5: Role-based admin access control
 */

/**
 * GET /api/admin/users
 * Requirement 6.1: Allow admin to view all user accounts
 */
async function getAllUsers(req, res) {
  try {
    const result = await pool.query(
      `SELECT 
         u.user_id,
         u.full_name,
         u.email,
         u.role,
         u.account_status,
         u.created_at,
         COUNT(l.listing_id)::int AS listings_count
       FROM users u
       LEFT JOIN listings l ON l.owner_user_id = u.user_id
       GROUP BY u.user_id, u.full_name, u.email, u.role, u.account_status, u.created_at
       ORDER BY u.created_at DESC`
    );

    return res.status(200).json({
      success: true,
      users: result.rows
    });
  } catch (error) {
    console.error("Admin getAllUsers error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users"
    });
  }
}

/**
 * PATCH /api/admin/users/:userId/status
 * Requirement 6.2: Deactivate user account
 * Requirement 6.3: Ban user account
 */
async function updateUserStatus(req, res) {
  const { userId } = req.params;
  const { status } = req.body;

  const validStatuses = ["active", "deactivated", "banned"];
  if (!status || !validStatuses.includes(status.toLowerCase())) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`
    });
  }

  const targetStatus = status.toLowerCase();

  // Safety: Admin cannot ban or deactivate their own account
  if (Number(req.user.userId) === Number(userId) && targetStatus !== "active") {
    return res.status(400).json({
      success: false,
      message: "Administrators cannot deactivate or ban their own account"
    });
  }

  try {
    const checkResult = await pool.query(
      "SELECT user_id, full_name, email, role, account_status FROM users WHERE user_id = $1",
      [userId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const updatedResult = await pool.query(
      `UPDATE users
       SET account_status = $1
       WHERE user_id = $2
       RETURNING user_id, full_name, email, role, account_status`,
      [targetStatus, userId]
    );

    return res.status(200).json({
      success: true,
      message: `User account status updated to ${targetStatus}`,
      user: updatedResult.rows[0]
    });
  } catch (error) {
    console.error("Admin updateUserStatus error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update user status"
    });
  }
}

/**
 * GET /api/admin/listings
 * Requirement 6.4: Allow admin to view all listings
 */
async function getAllListings(req, res) {
  try {
    const result = await pool.query(
      `SELECT 
         l.listing_id,
         l.owner_user_id,
         l.title,
         l.description,
         l.price,
         l.status,
         l.category_id,
         c.category_name,
         u.full_name AS owner_name,
         u.email AS owner_email,
         l.created_at,
         (
           SELECT file_path 
           FROM listing_photos lp 
           WHERE lp.listing_id = l.listing_id 
           ORDER BY lp.photo_id ASC 
           LIMIT 1
         ) AS primary_photo
       FROM listings l
       LEFT JOIN categories c ON l.category_id = c.category_id
       LEFT JOIN users u ON l.owner_user_id = u.user_id
       ORDER BY l.created_at DESC`
    );

    return res.status(200).json({
      success: true,
      listings: result.rows
    });
  } catch (error) {
    console.error("Admin getAllListings error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve listings"
    });
  }
}

/**
 * DELETE /api/admin/listings/:listingId
 * Requirement 6.5: Allow admin to delete any listing
 */
async function deleteListing(req, res) {
  const { listingId } = req.params;

  try {
    const checkResult = await pool.query(
      "SELECT listing_id, title FROM listings WHERE listing_id = $1",
      [listingId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Listing not found"
      });
    }

    // Clean up dependent child records safely
    await pool.query(
      "DELETE FROM messages WHERE thread_id IN (SELECT thread_id FROM message_threads WHERE listing_id = $1)",
      [listingId]
    );
    await pool.query(
      "DELETE FROM message_threads WHERE listing_id = $1",
      [listingId]
    );
    await pool.query(
      "DELETE FROM listing_photos WHERE listing_id = $1",
      [listingId]
    );
    await pool.query(
      "DELETE FROM listings WHERE listing_id = $1",
      [listingId]
    );

    return res.status(200).json({
      success: true,
      message: "Listing deleted successfully by administrator"
    });
  } catch (error) {
    console.error("Admin deleteListing error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete listing"
    });
  }
}

/**
 * GET /api/admin/categories
 * Retrieve all categories (active and deactivated) with listing counts
 */
async function getAllCategories(req, res) {
  try {
    const result = await pool.query(
      `SELECT 
         c.category_id,
         c.category_name,
         c.active,
         COUNT(l.listing_id)::int AS listings_count
       FROM categories c
       LEFT JOIN listings l ON l.category_id = c.category_id
       GROUP BY c.category_id, c.category_name, c.active
       ORDER BY c.category_name ASC`
    );

    return res.status(200).json({
      success: true,
      categories: result.rows
    });
  } catch (error) {
    console.error("Admin getAllCategories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve categories"
    });
  }
}

/**
 * POST /api/admin/categories
 * Requirement 6.6: Allow admin to create a category
 */
async function createCategory(req, res) {
  const { categoryName } = req.body;
  const validation = validateCategoryName(categoryName);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: validation.errors.categoryName,
      errors: validation.errors
    });
  }

  try {
    const existing = await pool.query(
      "SELECT category_id FROM categories WHERE LOWER(category_name) = LOWER($1)",
      [validation.sanitizedName]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists"
      });
    }

    const result = await pool.query(
      `INSERT INTO categories (category_name, active)
       VALUES ($1, true)
       RETURNING category_id, category_name, active`,
      [validation.sanitizedName]
    );

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category: { ...result.rows[0], listings_count: 0 }
    });
  } catch (error) {
    console.error("Admin createCategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create category"
    });
  }
}

/**
 * PUT /api/admin/categories/:categoryId
 * Requirement 6.7: Allow admin to edit a category name
 */
async function updateCategory(req, res) {
  const { categoryId } = req.params;
  const { categoryName } = req.body;
  const validation = validateCategoryName(categoryName);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: validation.errors.categoryName,
      errors: validation.errors
    });
  }

  try {
    const check = await pool.query(
      "SELECT category_id FROM categories WHERE category_id = $1",
      [categoryId]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    const duplicate = await pool.query(
      "SELECT category_id FROM categories WHERE LOWER(category_name) = LOWER($1) AND category_id <> $2",
      [validation.sanitizedName, categoryId]
    );

    if (duplicate.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Another category with this name already exists"
      });
    }

    const updated = await pool.query(
      `UPDATE categories
       SET category_name = $1
       WHERE category_id = $2
       RETURNING category_id, category_name, active`,
      [validation.sanitizedName, categoryId]
    );

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category: updated.rows[0]
    });
  } catch (error) {
    console.error("Admin updateCategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update category"
    });
  }
}

/**
 * PATCH /api/admin/categories/:categoryId/status
 * Requirement 6.8: Allow admin to deactivate (or reactivate) a category
 * Deactivated categories cannot be selected for new listings.
 */
async function updateCategoryStatus(req, res) {
  const { categoryId } = req.params;
  const { active } = req.body;

  const validation = validateCategoryStatus(active);
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: validation.errors.active,
      errors: validation.errors
    });
  }

  try {
    const check = await pool.query(
      "SELECT category_id FROM categories WHERE category_id = $1",
      [categoryId]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    const updated = await pool.query(
      `UPDATE categories
       SET active = $1
       WHERE category_id = $2
       RETURNING category_id, category_name, active`,
      [active, categoryId]
    );

    return res.status(200).json({
      success: true,
      message: active
        ? "Category reactivated successfully"
        : "Category deactivated successfully",
      category: updated.rows[0]
    });
  } catch (error) {
    console.error("Admin updateCategoryStatus error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update category status"
    });
  }
}

module.exports = {
  getAllUsers,
  updateUserStatus,
  getAllListings,
  deleteListing,
  getAllCategories,
  createCategory,
  updateCategory,
  updateCategoryStatus
};


import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import api, { getImageUrl } from "../services/api";
import "./Listings.css";

function Listings() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search, Filter, Sort state (Desktop Mockup 5 & Req 7.1-7.3)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    async function loadCategories() {
      try {
        const categoriesRes = await api.get("/categories");
        if (categoriesRes.data.success) {
          setCategories(categoriesRes.data.categories || []);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    }
    loadCategories();
  }, []);

  // Fetch filtered/sorted listings from server API (Req 7.1, 7.2, 7.3)
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const params = {};
        if (searchQuery.trim()) params.search = searchQuery.trim();
        if (selectedCategory !== "all") params.category = selectedCategory;
        if (sortBy) params.sort = sortBy;

        const listingsRes = await api.get("/listings", { params });
        if (!cancelled && listingsRes.data.success) {
          setListings(listingsRes.data.listings || []);
        }
      } catch (err) {
        console.error("Failed to load listings data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedCategory, sortBy]);

  // Keep client-side fallback ordering/filtering synchronized
  const filteredListings = useMemo(() => {
    return listings;
  }, [listings]);

  return (
    <div className="listings-page-container">
      <header className="listings-header">
        <h1 className="listings-title">Browse Marketplace Listings</h1>
        <p className="listings-subtitle">
          Find electronics, clothing, home goods, and more from verified community sellers.
        </p>
      </header>

      {/* Desktop Mockup 5: Search, Filter Chips & Sort Controls */}
      <section className="controls-panel" aria-label="Search and filter listings">
        <div className="search-and-sort-row">
          {/* Search by title (Req 7.1) */}
          <div className="search-box-wrapper">
            <span className="search-icon">🔍</span>
            <input
              id="listings-search-input"
              type="text"
              placeholder="Search listings by title (e.g., iPhone, Laptop, Jacket)..."
              className="listings-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Sort dropdown (Req 7.3) */}
          <div className="sort-wrapper">
            <label htmlFor="listings-sort-select" className="sort-label">
              Sort By:
            </label>
            <select
              id="listings-sort-select"
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Chips (Req 7.2) */}
        <div className="category-chips-row" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            className={`category-chip-btn ${selectedCategory === "all" ? "active" : ""}`}
            onClick={() => setSelectedCategory("all")}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.category_id}
              type="button"
              className={`category-chip-btn ${
                String(selectedCategory) === String(cat.category_id) ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(String(cat.category_id))}
            >
              {cat.category_name}
            </button>
          ))}
        </div>
      </section>

      {/* Results Count Summary */}
      <div className="results-summary-bar">
        <span>
          Showing <strong>{filteredListings.length}</strong> active listing
          {filteredListings.length === 1 ? "" : "s"}
        </span>
        {(searchQuery || selectedCategory !== "all") && (
          <button
            type="button"
            className="filter-clear-link"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
          >
            Clear active filters ✕
          </button>
        )}
      </div>

      {loading ? (
        <div className="listings-loading-state">
          <div className="spinner-mini" />
          <p>Loading marketplace listings...</p>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="listings-empty-state">
          <div className="empty-state-icon">🔍</div>
          <h2>No matching listings found</h2>
          <p>We couldn't find anything matching your current filters. Try searching with different keywords or resetting filters.</p>
          <button
            type="button"
            className="btn-reset-filters"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* 4-Column Card Grid (Desktop Mockup 5) */
        <div className="listings-grid">
          {filteredListings.map((item) => (
            <Link
              key={item.listing_id}
              to={`/listings/${item.listing_id}`}
              className="listing-card"
            >
              <div className="card-image-box">
                {item.primary_photo ? (
                  <img
                    src={getImageUrl(item.primary_photo)}
                    alt={item.title}
                    className="card-img"
                  />
                ) : (
                  <div className="card-placeholder">📷</div>
                )}
                <span className="card-category-badge">{item.category_name}</span>
                {item.status === "sold" && (
                  <span className="card-sold-badge">SOLD</span>
                )}
              </div>

              <div className="card-body">
                <h2 className="card-title">{item.title}</h2>
                <p className="card-desc-snippet">{item.description}</p>

                <div className="card-footer">
                  <span className="card-price">
                    ${Number(item.price).toFixed(2)}
                  </span>
                  <span className="card-seller">by {item.seller_name}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Listings;
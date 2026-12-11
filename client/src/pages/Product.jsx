
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://my-fullstac-project-part-a-backend.onrender.com"
).replace(/\/$/, "");

export default function Product() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProducts = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/products`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load products");
        }

        const productList = Array.isArray(data)
          ? data
          : data.products || [];

        setProducts(productList);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [navigate]);

  const categories = [
    "All",
    ...new Set(products.map((p) => p.category).filter(Boolean)),
  ];

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products
      .filter((product) => {
        const matchesSearch =
          !query ||
          [product.name, product.category, product.description].some(
            (value) =>
              String(value || "").toLowerCase().includes(query)
          );

        const matchesCategory =
          category === "All" || product.category === category;

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sort === "price-low") {
          return Number(a.price) - Number(b.price);
        }

        if (sort === "price-high") {
          return Number(b.price) - Number(a.price);
        }

        if (sort === "name") {
          return (a.name || "").localeCompare(b.name || "");
        }

        return new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0);
      });
  }, [products, search, category, sort]);

  return (
    <div className="page-wrap">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/dashboard">
            ← Dashboard
          </Link>

          <span className="eyebrow">YOUR CATALOG</span>
          <h1>Products</h1>
          <p>View and manage the products in your collection.</p>
        </div>

        <div className="detail-actions">
          <Link className="button button-secondary" to="/cart">
            Cart
          </Link>

          <Link className="button button-secondary" to="/orders">
            Orders
          </Link>

          <Link className="button button-primary" to="/add-product">
            + Add product
          </Link>
        </div>
      </header>

      <section className="toolbar">
        <label className="search-box">
          <span>⌕</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
          />
        </label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "All" ? "All categories" : c}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="name">Name A-Z</option>
        </select>

        <span className="results-count">
          {filteredProducts.length} products
        </span>
      </section>

      {loading && (
        <div className="state-panel">Loading products...</div>
      )}

      {error && (
        <div className="alert alert-error">{error}</div>
      )}

      {!loading && !error && filteredProducts.length > 0 && (
        <section className="products-grid">
          {filteredProducts.map((product) => (
            <article className="product-card" key={product._id}>
              <Link
                className="product-image"
                to={`/product/${product._id}`}
              >
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} />
                ) : (
                  <span>▦</span>
                )}
              </Link>

              <div className="product-card-body">
                <span className="product-category">
                  {product.category || "Uncategorized"}
                </span>

                <h2>{product.name}</h2>

                <p>
                  {product.description || "No description provided."}
                </p>

                <div className="product-card-bottom">
                  <strong>
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </strong>

                  <Link to={`/product/${product._id}`}>
                    View details →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">▦</span>

          <h2>
            {search ? "No matching products" : "Your catalog is empty"}
          </h2>

          <p>
            {search
              ? "Try another search term."
              : "Add your first product to start building your catalog."}
          </p>

          {!search && (
            <Link className="button button-primary" to="/add-product">
              + Add your first product
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

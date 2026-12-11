
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function Productdetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await fetch(`${API_URL}/products/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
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
          throw new Error(data.message || "Product not found");
        }

        setProduct(data.product || data);

      } catch (err) {
        setError(err.message);

      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="page-wrap">
        <div className="state-panel">Loading product…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wrap">
        <Link className="back-link" to="/products">
          ← Products
        </Link>
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  if (!product) return null;

  const addToCart = async () => {
    setCartMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          productId: product._id,
          quantity: 1,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add to cart");
      }

      setCartMessage("Added to your cart.");

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-wrap">
      <Link className="back-link" to="/products">
        ← Back to products
      </Link>

      <section className="detail-card">
        <div className="detail-image">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <span>▦</span>
          )}
        </div>

        <div className="detail-content">
          <span className="product-category">
            {product.category || "Uncategorized"}
          </span>

          <h1>{product.name}</h1>

          <p className="detail-description">
            {product.description || "No description provided."}
          </p>

          <div className="detail-price">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </div>

          <div className="detail-meta">
            <span>Availability</span>
            <strong>{Number(product.stock || 0)} in stock</strong>
          </div>

          {product.sku && (
            <div className="detail-meta">
              <span>SKU</span>
              <strong>{product.sku}</strong>
            </div>
          )}

          <div className="detail-actions">
            <button
              className="button button-primary"
              onClick={addToCart}
              disabled={!product.stock}
            >
              Add to cart
            </button>

            <Link className="button button-secondary" to="/cart">
              View cart
            </Link>
          </div>

          {cartMessage && (
            <div className="auth-success">{cartMessage}</div>
          )}

          <Link className="back-link" to="/products">
            Return to products
          </Link>
        </div>
      </section>
    </div>
  );
}

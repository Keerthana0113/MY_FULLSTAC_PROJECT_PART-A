
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_PREFIX } from "../config";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState({
    items: [],
    subtotal: 0,
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const headers = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json",
  });

  useEffect(() => {
    let active = true;

    async function fetchCart() {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(`${API_PREFIX}/cart`, {
          headers: headers(),
        });

        const data = await response.json();

        if (!active) return;

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your cart");
        }

        setCart(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCart();

    return () => {
      active = false;
    };
  }, [navigate]);

  async function updateQuantity(productId, quantity) {
    setBusy(true);
    setError("");

    try {
      const response = await fetch(
        `${API_PREFIX}/cart/${productId}`,
        {
          method: "PATCH",
          headers: headers(),
          body: JSON.stringify({ quantity }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update quantity");
      }

      setCart(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(productId) {
    setBusy(true);
    setError("");

    try {
      const response = await fetch(
        `${API_PREFIX}/cart/${productId}`,
        {
          method: "DELETE",
          headers: headers(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove product");
      }

      setCart(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const itemCount = (cart.items || []).reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  if (loading) {
    return (
      <main className="page-wrap">
        <div className="state-panel">Loading cart...</div>
      </main>
    );
  }

  return (
    <main className="page-wrap cart-page">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/products">
            ← Continue shopping
          </Link>

          <span className="eyebrow">YOUR STORE</span>
          <h1>Shopping cart</h1>
          <p>Review your selected products before checkout.</p>
        </div>

        <div className="detail-actions">
          <Link className="button button-secondary" to="/orders">
            Order history
          </Link>

          <Link className="button button-primary" to="/products">
            Explore products
          </Link>
        </div>
      </header>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!cart.items?.length ? (
        <section className="empty-state cart-empty-state">
          <span className="empty-icon">▱</span>

          <h2>Your cart is waiting</h2>

          <p>
            You haven't added any products yet. Explore the collection
            and find something you love.
          </p>

          <Link className="button button-primary" to="/products">
            Browse products
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section
            className="cart-items-section"
            aria-label="Products in your cart"
          >
            <div className="cart-section-heading">
              <div>
                <h2>Your items</h2>
                <p>
                  {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
                </p>
              </div>

              <span className="cart-count-badge">
                {cart.items.length} products
              </span>
            </div>

            <div className="cart-products-grid">
              {cart.items.map(({ product, quantity, lineTotal }) => (
                <article
                  className="cart-product-card"
                  key={product._id}
                >
                  <div className="cart-product-image">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                      />
                    ) : (
                      <span className="cart-image-placeholder">
                        ▦
                      </span>
                    )}

                    <span className="cart-category-tag">
                      {product.category || "Product"}
                    </span>
                  </div>

                  <div className="cart-product-content">
                    <div className="cart-product-heading">
                      <div>
                        <h3>{product.name}</h3>

                        <p className="cart-unit-price">
                          {money(product.price)} <span>/ unit</span>
                        </p>
                      </div>

                      <strong className="cart-line-total">
                        {money(lineTotal)}
                      </strong>
                    </div>

                    {product.description && (
                      <p className="cart-product-description">
                        {product.description}
                      </p>
                    )}

                    <div className="cart-product-actions">
                      <div
                        className="quantity-control"
                        aria-label={`Quantity for ${product.name}`}
                      >
                        <button
                          type="button"
                          disabled={busy || quantity <= 1}
                          onClick={() =>
                            updateQuantity(product._id, quantity - 1)
                          }
                        >
                          −
                        </button>

                        <span>{quantity}</span>

                        <button
                          type="button"
                          disabled={
                            busy || quantity >= product.stock
                          }
                          onClick={() =>
                            updateQuantity(product._id, quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="text-button danger-text remove-cart-item"
                        disabled={busy}
                        onClick={() => removeItem(product._id)}
                      >
                        Remove item
                      </button>
                    </div>

                    <p className="cart-stock-note">
                      {product.stock > 0
                        ? `${product.stock} available`
                        : "Currently out of stock"}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside className="summary-card cart-summary-card">
            <span className="eyebrow">PAYMENT DETAILS</span>

            <h2>Order summary</h2>

            <div className="summary-line">
              <span>Products ({itemCount})</span>
              <strong>{money(cart.subtotal)}</strong>
            </div>

            <div className="summary-line">
              <span>Delivery</span>
              <strong className="free-delivery">Free</strong>
            </div>

            <div className="summary-divider" />

            <div className="summary-line total-line">
              <span>Total</span>
              <strong>{money(cart.subtotal)}</strong>
            </div>

            <p className="cart-summary-note">
              Taxes and final charges, if applicable, are shown at checkout.
            </p>

            <Link
              className="button button-primary full-button"
              to="/checkout"
            >
              Proceed to checkout →
            </Link>

            <Link className="cart-secure-note" to="/products">
              ← Keep shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}

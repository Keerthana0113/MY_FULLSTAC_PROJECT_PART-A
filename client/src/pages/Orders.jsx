
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_PREFIX } from "../config";

export default function Orders() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [orders, setOrders] = useState([]);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchOrders() {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const url = id
          ? `${API_PREFIX}/orders/${id}`
          : `${API_PREFIX}/orders`;

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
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
          throw new Error(data.message || "Unable to load orders");
        }

        if (id) {
          setOrder(data.order);
        } else {
          setOrders(data.orders || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchOrders();

    return () => {
      active = false;
    };
  }, [id, navigate]);

  if (loading) {
    return (
      <main className="page-wrap">
        <div className="state-panel">Loading orders...</div>
      </main>
    );
  }

  if (id) {
    return (
      <main className="page-wrap">
        <Link className="back-link" to="/orders">
          ← Order history
        </Link>

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {order && (
          <section className="editor-card order-confirm">
            <div className="success-mark">✓</div>

            <span className="eyebrow">ORDER CONFIRMED</span>

            <h1>Thank you for your order</h1>

            <p>
              Your order reference is <strong>{order._id}</strong>
            </p>

            <p>
              Status: <strong className="status-pill">
                {order.status}
              </strong>
            </p>

            <h2>Items</h2>

            {(order.items || []).map((item, index) => (
              <div className="summary-line" key={index}>
                <span>
                  {item.name} × {item.quantity}
                </span>

                <strong>
                  ₹{(
                    Number(item.price) * Number(item.quantity)
                  ).toLocaleString("en-IN")}
                </strong>
              </div>
            ))}

            <hr />

            <div className="summary-line total-line">
              <span>Total</span>

              <strong>
                ₹{Number(order.total || 0).toLocaleString("en-IN")}
              </strong>
            </div>

            {order.address && (
              <p>
                Delivering to: {order.address.line1},{" "}
                {order.address.city}, {order.address.country}
              </p>
            )}

            <Link className="button button-primary" to="/orders">
              View order history
            </Link>
          </section>
        )}
      </main>
    );
  }

  return (
    <main className="page-wrap">
      <header className="page-header">
        <div>
          <span className="eyebrow">YOUR PURCHASES</span>

          <h1>Order history</h1>

          <p>Track the status of your orders.</p>
        </div>

        <Link className="button button-secondary" to="/products">
          Shop products
        </Link>
      </header>

      {error && (
        <div className="alert alert-error">{error}</div>
      )}

      {!orders.length ? (
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>

          <Link className="button button-primary" to="/products">
            Browse products
          </Link>
        </div>
      ) : (
        <section className="editor-card">
          {orders.map((o) => (
            <Link
              className="order-list-row"
              to={`/orders/${o._id}`}
              key={o._id}
            >
              <div>
                <strong>
                  Order #{o._id.slice(-8).toUpperCase()}
                </strong>

                <small>
                  {new Date(o.createdAt).toLocaleString()}
                </small>
              </div>

              <span className="status-pill">{o.status}</span>

              <strong>
                ₹{Number(o.total || 0).toLocaleString("en-IN")}
              </strong>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}

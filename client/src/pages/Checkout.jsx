
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_PREFIX } from "../config";

const empty = {
  customer: {
    name: "",
    email: "",
    phone: "",
  },
  address: {
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  },
};

export default function Checkout() {
  const navigate = useNavigate();

  const [form, setForm] = useState(empty);
  const [cart, setCart] = useState({
    items: [],
    subtotal: 0,
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const headers = {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json",
  };

  useEffect(() => {
    let active = true;

    async function loadCheckout() {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const [cartResponse, profileResponse] = await Promise.all([
          fetch(`${API_PREFIX}/cart`, {
            headers,
          }),
          fetch(`${API_PREFIX}/profile`, {
            headers,
          }),
        ]);

        const cartData = await cartResponse.json();
        const profileData = await profileResponse.json();

        if (!active) return;

        if (
          cartResponse.status === 401 ||
          profileResponse.status === 401
        ) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        if (!cartResponse.ok) {
          throw new Error(
            cartData.message || "Unable to load cart"
          );
        }

        if (!profileResponse.ok) {
          throw new Error(
            profileData.message || "Unable to load profile"
          );
        }

        setCart(cartData);

        if (profileData.user) {
          setForm((previous) => ({
            ...previous,
            customer: {
              ...previous.customer,
              name: profileData.user.name || "",
              email: profileData.user.email || "",
            },
          }));
        }

        if (profileData.profile) {
          setForm((previous) => ({
            ...previous,
            address: {
              ...previous.address,
              line1: profileData.profile.address || "",
              city: profileData.profile.city || "",
              state: profileData.profile.state || "",
              postalCode: profileData.profile.postalCode || "",
              country: profileData.profile.country || "India",
            },
          }));
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCheckout();

    return () => {
      active = false;
    };
  }, [navigate]);

  const change = (section, key, value) => {
    setForm((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [key]: value,
      },
    }));
  };

  async function submit(e) {
    e.preventDefault();

    setError("");
    setSaving(true);

    try {
      const response = await fetch(`${API_PREFIX}/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to place order");
      }

      if (!data.order?._id) {
        throw new Error("Order created but response is missing order details");
      }

      navigate(`/orders/${data.order._id}`, {
        replace: true,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="page-wrap">
        <div className="state-panel">
          Loading checkout...
        </div>
      </main>
    );
  }

  return (
    <main className="page-wrap narrow-page">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/cart">
            ← Cart
          </Link>

          <span className="eyebrow">SECURE CHECKOUT</span>

          <h1>Delivery details</h1>

          <p>
            Enter the customer and shipping information.
          </p>
        </div>
      </header>

      {!cart.items?.length ? (
        <div className="empty-state">
          <p>Your cart is empty.</p>

          <Link to="/products">
            Browse products
          </Link>
        </div>
      ) : (
        <form className="editor-card" onSubmit={submit}>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <h2>Customer details</h2>

          <div className="form-grid">
            {[
              ["name", "Full name", "text"],
              ["email", "Email address", "email"],
              ["phone", "Phone number", "tel"],
            ].map(([key, label, type]) => (
              <div className="field" key={key}>
                <label>{label} *</label>

                <input
                  required
                  type={type}
                  value={form.customer[key]}
                  onChange={(e) =>
                    change("customer", key, e.target.value)
                  }
                />
              </div>
            ))}
          </div>

          <h2>Delivery address</h2>

          <div className="form-grid">
            {[
              ["line1", "Address line 1"],
              ["line2", "Address line 2"],
              ["city", "City"],
              ["state", "State"],
              ["postalCode", "Postal code"],
              ["country", "Country"],
            ].map(([key, label]) => {
              const required = [
                "line1",
                "city",
                "postalCode",
                "country",
              ].includes(key);

              return (
                <div className="field" key={key}>
                  <label>
                    {label} {required ? "*" : ""}
                  </label>

                  <input
                    required={required}
                    value={form.address[key]}
                    onChange={(e) =>
                      change("address", key, e.target.value)
                    }
                  />
                </div>
              );
            })}
          </div>

          <div className="checkout-total">
            <strong>Order total</strong>

            <strong>
              ₹{Number(cart.subtotal || 0).toLocaleString("en-IN")}
            </strong>
          </div>

          <button
            className="button button-primary full-button"
            type="submit"
            disabled={saving}
          >
            {saving ? "Placing order..." : "Place order"}
          </button>
        </form>
      )}
    </main>
  );
}

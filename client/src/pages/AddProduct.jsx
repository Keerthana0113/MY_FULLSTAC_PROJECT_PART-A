
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API = (
  import.meta.env.VITE_API_URL ||
  "https://my-fullstac-project-part-a-backend.onrender.com"
).replace(/\/$/, "");

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  imageUrl: "",
  stock: "0",
};

export default function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.category.trim() || form.price === "") {
      setError("Please complete the product name, category and price.");
      return;
    }

    if (
      Number(form.price) < 0 ||
      Number(form.stock) < 0 ||
      !Number.isFinite(Number(form.price)) ||
      !Number.isInteger(Number(form.stock))
    ) {
      setError("Enter a valid price and non-negative whole-number stock.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          description: form.description.trim(),
          category: form.category.trim(),
          price: Number(form.price),
          stock: Number(form.stock),
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not save product");
      }

      navigate("/products", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-wrap narrow-page">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/products">
            ← Products
          </Link>
          <span className="eyebrow">YOUR CATALOG</span>
          <h1>Add product</h1>
          <p>Add a new item to your product collection.</p>
        </div>
      </header>

      <form className="editor-card" onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-grid">
          <div className="field full-field">
            <label htmlFor="name">Product name *</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Wireless headphones"
              required
              maxLength={120}
            />
          </div>

          <div className="field">
            <label htmlFor="category">Category *</label>
            <input
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Electronics"
              required
              maxLength={80}
            />
          </div>

          <div className="field">
            <label htmlFor="price">Price (₹) *</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="0.00"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="stock">Stock quantity</label>
            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
            />
          </div>

          <div className="field full-field">
            <label htmlFor="imageUrl">Product image URL</label>
            <input
              id="imageUrl"
              name="imageUrl"
              type="url"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/product.jpg"
            />
          </div>

          <div className="field full-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="5"
              maxLength={2000}
              placeholder="Describe the product..."
            />
          </div>
        </div>

        <div className="form-actions">
          <Link className="button button-secondary" to="/products">
            Cancel
          </Link>

          <button
            className="button button-primary"
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving…" : "Save product"}
          </button>
        </div>
      </form>
    </div>
  );
}

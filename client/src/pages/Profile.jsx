
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://my-fullstac-project-part-a-backend.onrender.com"
).replace(/\/$/, "");

const initialForm = {
  name: "",
  email: "",
  profileImage: "",
  dateOfBirth: "",
  gender: "",
  nationality: "",
  phone: "",
  alternatePhone: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
  occupation: "",
  company: "",
  education: "",
  skills: "",
  experience: 0,
  bio: "",
  website: "",
  socialLinks: {
    linkedin: "",
    github: "",
    instagram: "",
  },
  preferences: {
    language: "English",
    theme: "Dark",
    notifications: true,
  },
};

function Profile() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [completion, setCompletion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/profile`, {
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
          throw new Error(data.message || "Unable to load profile");
        }

        const user = data.user || {};
        const profile = data.profile || {};

        setForm({
          ...initialForm,
          ...profile,
          name: user.name || profile.name || "",
          email: user.email || profile.email || "",
          dateOfBirth: profile.dateOfBirth
            ? new Date(profile.dateOfBirth).toISOString().slice(0, 10)
            : "",
          skills: Array.isArray(profile.skills)
            ? profile.skills.join(", ")
            : "",
          socialLinks: {
            ...initialForm.socialLinks,
            ...profile.socialLinks,
          },
          preferences: {
            ...initialForm.preferences,
            ...profile.preferences,
          },
        });

        setCompletion(data.completion || 0);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate, token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
    setMessage("");
  };

  const handleNestedChange = (section, field, value) => {
    setForm((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: value,
      },
    }));

    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email)) {
      setError("Please enter a valid email address");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        experience: Number(form.experience) || 0,
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      };

      delete payload._id;
      delete payload.user;
      delete payload.createdAt;
      delete payload.updatedAt;
      delete payload.__v;
      delete payload.isProfileComplete;

      const response = await fetch(`${API_URL}/api/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      const updatedUser = data.user || {};
      const updatedProfile = data.profile || {};

      setCompletion(data.completion || 0);

      setForm((previous) => ({
        ...previous,
        ...updatedProfile,
        name: updatedUser.name || previous.name,
        email: updatedUser.email || previous.email,
        dateOfBirth: updatedProfile.dateOfBirth
          ? new Date(updatedProfile.dateOfBirth).toISOString().slice(0, 10)
          : previous.dateOfBirth,
        skills: Array.isArray(updatedProfile.skills)
          ? updatedProfile.skills.join(", ")
          : previous.skills,
        socialLinks: {
          ...initialForm.socialLinks,
          ...updatedProfile.socialLinks,
        },
        preferences: {
          ...initialForm.preferences,
          ...updatedProfile.preferences,
        },
      }));

      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-page">Loading profile...</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-card">

        <div className="profile-heading">
          <div className="profile-avatar">
            {form.profileImage ? (
              <img
                src={form.profileImage}
                alt="Profile"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              "👤"
            )}
          </div>

          <h1>My Profile</h1>
          <p>Manage your personal and professional information</p>

          <div className="completion-section">
            <div className="completion-label">
              <span>Profile Completion</span>
              <strong>{completion}%</strong>
            </div>

            <div className="completion-track">
              <div
                className="completion-fill"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}

        <form onSubmit={handleSubmit}>

          <h2>Personal Information</h2>

          <div className="profile-form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Profile Image URL</label>
              <input
                name="profileImage"
                value={form.profileImage}
                onChange={handleChange}
                placeholder="Enter image URL"
              />
            </div>

            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
                max={new Date().toISOString().slice(0, 10)}
              />
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">
                  Prefer not to say
                </option>
              </select>
            </div>

            <div className="form-group">
              <label>Nationality</label>
              <input
                name="nationality"
                value={form.nationality}
                onChange={handleChange}
              />
            </div>
          </div>

          <h2>Contact Information</h2>

          <div className="profile-form-grid">
            {[
              ["phone", "Phone Number"],
              ["alternatePhone", "Alternate Phone"],
              ["address", "Address"],
              ["city", "City"],
              ["state", "State"],
              ["postalCode", "Postal Code"],
              ["country", "Country"],
            ].map(([name, label]) => (
              <div className="form-group" key={name}>
                <label>{label}</label>
                <input
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                />
              </div>
            ))}
          </div>

          <h2>Professional Information</h2>

          <div className="profile-form-grid">
            {[
              ["occupation", "Occupation"],
              ["company", "Company"],
              ["education", "Education"],
              ["experience", "Years of Experience"],
            ].map(([name, label]) => (
              <div className="form-group" key={name}>
                <label>{label}</label>
                <input
                  name={name}
                  type={name === "experience" ? "number" : "text"}
                  min={name === "experience" ? "0" : undefined}
                  max={name === "experience" ? "80" : undefined}
                  value={form[name]}
                  onChange={handleChange}
                />
              </div>
            ))}

            <div className="form-group full-width">
              <label>Skills</label>
              <input
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="React, Node.js, MongoDB"
              />
              <small>Separate skills with commas.</small>
            </div>

            <div className="form-group full-width">
              <label>About Me / Bio</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows="4"
                maxLength="500"
                placeholder="Tell us something about yourself"
              />
            </div>

            <div className="form-group full-width">
              <label>Website</label>
              <input
                name="website"
                value={form.website}
                onChange={handleChange}
                placeholder="https://example.com"
              />
            </div>
          </div>

          <h2>Social Media Links</h2>

          <div className="profile-form-grid">
            {[
              ["linkedin", "LinkedIn"],
              ["github", "GitHub"],
              ["instagram", "Instagram"],
            ].map(([field, label]) => (
              <div className="form-group" key={field}>
                <label>{label}</label>
                <input
                  value={form.socialLinks[field]}
                  onChange={(e) =>
                    handleNestedChange(
                      "socialLinks",
                      field,
                      e.target.value
                    )
                  }
                  placeholder={`Enter ${label} URL`}
                />
              </div>
            ))}
          </div>

          <h2>Account Preferences</h2>

          <div className="profile-form-grid">
            <div className="form-group">
              <label>Language</label>
              <select
                value={form.preferences.language}
                onChange={(e) =>
                  handleNestedChange(
                    "preferences",
                    "language",
                    e.target.value
                  )
                }
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Kannada">Kannada</option>
              </select>
            </div>

            <div className="form-group">
              <label>Theme</label>
              <select
                value={form.preferences.theme}
                onChange={(e) =>
                  handleNestedChange(
                    "preferences",
                    "theme",
                    e.target.value
                  )
                }
              >
                <option value="Dark">Dark</option>
                <option value="Light">Light</option>
                <option value="System">System</option>
              </select>
            </div>

            <div className="form-group full-width notification-setting">
              <label>
                <input
                  type="checkbox"
                  checked={form.preferences.notifications}
                  onChange={(e) =>
                    handleNestedChange(
                      "preferences",
                      "notifications",
                      e.target.checked
                    )
                  }
                />
                Enable notifications
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={saving}
          >
            {saving ? "Saving Profile..." : "Save Profile"}
          </button>
        </form>

        <ChangePassword />

        <Link to="/dashboard">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default Profile;

function ChangePassword() {
  const navigate = useNavigate();

  const [values, setValues] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (e) => {
    setValues((v) => ({
      ...v,
      [e.target.name]: e.target.value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (values.newPassword.length < 6) {
      setError("New password must contain at least 6 characters.");
      return;
    }

    if (values.newPassword !== values.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/change-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            currentPassword: values.currentPassword,
            newPassword: values.newPassword,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to change password");
      }

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setMessage("Password changed successfully. Please log in again.");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="password-section">
      <h2>Change Password</h2>

      <form onSubmit={submit}>
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="auth-success">{message}</div>}

        <div className="profile-form-grid">
          {[
            ["currentPassword", "Current password"],
            ["newPassword", "New password"],
            ["confirmPassword", "Confirm new password"],
          ].map(([name, label]) => (
            <div className="form-group" key={name}>
              <label>{label}</label>
              <input
                type="password"
                name={name}
                value={values[name]}
                onChange={update}
                minLength="6"
                required
                autoComplete="new-password"
              />
            </div>
          ))}
        </div>

        <button className="button button-primary" disabled={saving}>
          {saving ? "Updating..." : "Update Password"}
        </button>
      </form>
    </section>
  );
}

import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client.js";

const categories = ["Wallet", "Electronics", "Earbuds", "Charger", "ID Card", "Keys", "Books", "Clothing", "Bag", "Other"];
const locations = [
  "Central Library",
  "Lecture Hall A",
  "Lecture Hall B",
  "Basketball Ground",
  "Basketball-ground bench",
  "Campus Security Desk",
  "Cafeteria",
  "Hostel Block C",
  "Admin Block",
  "Parking Lot",
];

export function ReportForm() {
  const { type } = useParams();
  const reportType = type === "found" ? "found" : "lost";
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    itemName: "",
    category: "Wallet",
    description: "",
    date: "",
    location: "Central Library",
    contactPreference: reportType === "found" ? "campus-security" : "in-app",
    photo: null,
  });

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.itemName.trim()) return setError("Item name is required.");
    if (!form.description.trim()) return setError("Please describe the item.");
    if (!form.date) return setError("Date is required.");
    setLoading(true);
    try {
      const data = new FormData();
      data.append("type", reportType);
      data.append("itemName", form.itemName);
      data.append("category", form.category);
      data.append("description", form.description);
      data.append("date", form.date);
      data.append("location", form.location);
      data.append("contactPreference", form.contactPreference);
      if (form.photo) data.append("photo", form.photo);
      const result = await api("/api/reports", { method: "POST", formData: data });
      setSuccess("Report submitted.");
      navigate(`/items/${result.report._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <h1>Report a {reportType} item</h1>
      <p className="lede">Photos help classmates recognize the item. Your email stays private.</p>
      <form className="form" onSubmit={onSubmit}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <label>
          <span>Item name</span>
          <input value={form.itemName} onChange={(e) => set("itemName", e.target.value)} required />
        </label>
        <div className="split">
          <label>
            <span>Category</span>
            <select value={form.category} onChange={(e) => set("category", e.target.value)}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Date {reportType}</span>
            <input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} required />
          </label>
        </div>
        <label>
          <span>Location</span>
          <select value={form.location} onChange={(e) => set("location", e.target.value)}>
            {locations.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Description</span>
          <textarea rows="4" value={form.description} onChange={(e) => set("description", e.target.value)} required />
        </label>
        <label>
          <span>Photo (optional, JPG/PNG/WEBP, 2 MB max)</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => set("photo", e.target.files[0])} />
        </label>
        <label>
          <span>Contact preference</span>
          <select value={form.contactPreference} onChange={(e) => set("contactPreference", e.target.value)}>
            <option value="in-app">Keep coordination in the app</option>
            <option value="email-after-approval">Share email only after a claim is approved</option>
            <option value="campus-security">Hand over at campus security</option>
          </select>
        </label>
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Submitting…" : "Submit report"}
        </button>
      </form>
    </main>
  );
}

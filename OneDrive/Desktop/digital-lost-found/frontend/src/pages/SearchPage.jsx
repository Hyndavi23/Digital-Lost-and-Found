import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client.js";
import { ItemCard } from "../components/ItemCard.jsx";

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    q: params.get("q") || "",
    category: params.get("category") || "",
    type: params.get("type") || "",
    location: params.get("location") || "",
    from: params.get("from") || "",
    to: params.get("to") || "",
  });

  useEffect(() => {
    const query = new URLSearchParams(form);
    setLoading(true);
    api(`/api/reports?${query.toString()}`)
      .then((data) => setReports(data.reports))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [form.q, form.category, form.type, form.location, form.from, form.to]);

  function update(key, value) {
    const next = { ...form, [key]: value };
    setForm(next);
    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => v && sp.set(k, v));
    setParams(sp);
  }

  return (
    <main className="page">
      <h1>Search campus reports</h1>
      <p className="lede">Filter by keyword, category, date, location, and lost or found.</p>
      <div className="filters">
        <input value={form.q} onChange={(e) => update("q", e.target.value)} placeholder="Keyword" />
        <select value={form.category} onChange={(e) => update("category", e.target.value)}>
          <option value="">Any category</option>
          {["Wallet", "Electronics", "Earbuds", "Charger", "ID Card", "Keys", "Books", "Clothing", "Bag", "Other"].map(
            (c) => (
              <option key={c}>{c}</option>
            )
          )}
        </select>
        <select value={form.type} onChange={(e) => update("type", e.target.value)}>
          <option value="">Lost + found</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
        <input value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="Location" />
        <input type="date" value={form.from} onChange={(e) => update("from", e.target.value)} />
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="loading">Searching…</div>
      ) : reports.length === 0 ? (
        <div className="empty">No items matched those filters.</div>
      ) : (
        <div className="grid">
          {reports.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </main>
  );
}

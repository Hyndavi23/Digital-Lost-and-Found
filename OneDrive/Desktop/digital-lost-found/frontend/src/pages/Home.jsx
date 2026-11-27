import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { ItemCard } from "../components/ItemCard.jsx";

export function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api(`/api/reports${category ? `?category=${encodeURIComponent(category)}` : ""}`)
      .then((data) => setReports(data.reports))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [category]);

  const lost = useMemo(() => reports.filter((r) => r.type === "lost").slice(0, 6), [reports]);
  const found = useMemo(() => reports.filter((r) => r.type === "found").slice(0, 6), [reports]);
  const categories = ["", "Wallet", "Earbuds", "Charger", "Electronics", "ID Card", "Other"];

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="muted">For students, by the campus community</p>
          <h1>Find what you lost. Return what you found.</h1>
          <p className="lede">
            Digital Lost & Found helps students reconnect with wallets, chargers, earbuds, and everyday campus
            items — with private contact details and a clear claim workflow.
          </p>
          <form
            className="search-row"
            onSubmit={(e) => {
              e.preventDefault();
              navigate(`/search?q=${encodeURIComponent(q)}`);
            }}
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by item, place, or keyword"
              aria-label="Search items"
            />
            <button className="btn btn-primary" type="submit">
              Search
            </button>
          </form>
        </div>
        <aside className="hero-aside">
          <h2 className="section-title">How it works</h2>
          <p>1. Report a lost or found item with a photo and location.</p>
          <p>2. Review possible-match suggestions (never confirmed automatically).</p>
          <p>3. Submit a claim, verify ownership, and mark the item returned.</p>
        </aside>
      </section>

      <div className="pill-row">
        {categories.map((c) => (
          <button key={c || "all"} className={`pill ${category === c ? "active" : ""}`} onClick={() => setCategory(c)}>
            {c || "All categories"}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="loading">Loading recent campus reports…</div>}

      <section className="section">
        <h2 className="section-title">Lost items</h2>
        {!loading && lost.length === 0 ? (
          <div className="empty">No lost reports in this view yet.</div>
        ) : (
          <div className="grid">
            {lost.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <h2 className="section-title">Found items</h2>
        {!loading && found.length === 0 ? (
          <div className="empty">No found reports in this view yet.</div>
        ) : (
          <div className="grid">
            {found.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

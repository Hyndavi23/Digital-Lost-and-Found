import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import { ItemCard } from "../components/ItemCard.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [proof, setProof] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const detail = await api(`/api/reports/${id}`);
      const matchData = await api(`/api/reports/${id}/matches`);
      setData(detail);
      setMatches(matchData.matches);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function submitClaim(e) {
    e.preventDefault();
    setNotice("");
    try {
      await api("/api/claims", {
        method: "POST",
        body: { reportId: id, message, ownershipProof: proof },
      });
      setNotice("Claim submitted. The report owner will review your verification details.");
      setMessage("");
      setProof("");
      await load();
    } catch (err) {
      setNotice(err.message);
    }
  }

  async function review(claimId, action) {
    try {
      await api(`/api/claims/${claimId}`, { method: "PATCH", body: { action } });
      setNotice(action === "approve" ? "Claim approved. Coordinate recovery next." : "Claim rejected.");
      await load();
    } catch (err) {
      setNotice(err.message);
    }
  }

  async function markReturned() {
    try {
      await api(`/api/reports/${id}/returned`, { method: "POST" });
      setNotice("Item marked as returned.");
      await load();
    } catch (err) {
      setNotice(err.message);
    }
  }

  if (loading) return <main className="page"><div className="loading">Loading item…</div></main>;
  if (error || !data) return <main className="page"><div className="alert alert-error">{error || "Not found"}</div></main>;

  const report = data.report;
  const canClaim = user && !report.isOwner && !data.myClaim && !["returned", "closed"].includes(report.status);

  return (
    <main className="page">
      {notice && <div className={`alert ${notice.includes("approved") || notice.includes("submitted") || notice.includes("returned") ? "alert-success" : "alert-info"}`}>{notice}</div>}
      <section className="detail">
        <div>
          {report.photoUrl ? <img src={report.photoUrl} alt={report.itemName} /> : <div className="thumb">{report.category}</div>}
        </div>
        <div className="card">
          <div className="card-body">
            <div className="pill-row" style={{ marginTop: 0 }}>
              <StatusBadge type={report.type} />
              <StatusBadge status={report.status} />
            </div>
            <h1>{report.itemName}</h1>
            <p className="muted">
              {report.location} · {new Date(report.date).toLocaleDateString()} · {report.category}
            </p>
            <p>{report.description}</p>
            <p className="muted">Reported by {report.reporter?.name || "a student"}. Contact details are hidden until a claim is approved.</p>
            {report.isOwner && (
              <button className="btn btn-success" onClick={markReturned}>
                Mark as returned
              </button>
            )}
          </div>
        </div>
      </section>

      {canClaim && (
        <form className="form section" onSubmit={submitClaim}>
          <h2 className="section-title">Submit a claim request</h2>
          <p className="muted">Describe unique details so the owner can verify this is yours.</p>
          <label>
            <span>Message to the owner</span>
            <textarea rows="3" value={message} onChange={(e) => setMessage(e.target.value)} required />
          </label>
          <label>
            <span>Ownership verification</span>
            <textarea
              rows="3"
              value={proof}
              onChange={(e) => setProof(e.target.value)}
              placeholder="Example: brown wallet with a polaroid and college ID"
              required
            />
          </label>
          <button className="btn btn-primary">Send claim</button>
        </form>
      )}

      {!user && (
        <p className="section">
          <Link to="/login">Log in</Link> to submit a claim.
        </p>
      )}

      {data.myClaim && (
        <div className="alert alert-info section">
          Your claim is <strong>{data.myClaim.status}</strong>.
          {data.myClaim.ownerResponse ? ` Owner note: ${data.myClaim.ownerResponse}` : ""}
        </div>
      )}

      {report.isOwner && data.claims?.length > 0 && (
        <section className="section">
          <h2 className="section-title">Claim requests</h2>
          {data.claims.map((claim) => (
            <article className="card" key={claim._id} style={{ marginBottom: 12 }}>
              <div className="card-body">
                <StatusBadge status={claim.status} />
                <p>
                  <strong>{claim.claimant?.name}</strong> · student ID {claim.claimant?.studentId}
                </p>
                <p>{claim.message}</p>
                <p>
                  <strong>Verification:</strong> {claim.ownershipProof}
                </p>
                {claim.status === "pending" && (
                  <div className="pill-row">
                    <button className="btn btn-success" onClick={() => review(claim._id, "approve")}>
                      Approve
                    </button>
                    <button className="btn btn-danger" onClick={() => review(claim._id, "reject")}>
                      Reject
                    </button>
                  </div>
                )}
                {claim.status === "approved" && (
                  <button className="btn btn-primary" onClick={() => api(`/api/claims/${claim._id}`, { method: "PATCH", body: { action: "complete" } }).then(load)}>
                    Confirm recovered
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="section">
        <h2 className="section-title">Possible match suggestions</h2>
        <p className="muted">These are automated suggestions based on name, category, and location — not confirmed matches.</p>
        {matches.length === 0 ? (
          <div className="empty">No suggestions right now.</div>
        ) : (
          <div className="grid">
            {matches.map((item) => (
              <ItemCard key={item._id} item={item} suggestion />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

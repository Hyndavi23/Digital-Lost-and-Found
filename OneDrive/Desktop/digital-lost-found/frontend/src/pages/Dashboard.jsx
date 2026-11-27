import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      setData(await api("/api/dashboard"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function act(claimId, action) {
    try {
      await api(`/api/claims/${claimId}`, { method: "PATCH", body: { action } });
      setNotice("Status updated.");
      await load();
    } catch (err) {
      setNotice(err.message);
    }
  }

  if (loading) return <main className="page"><div className="loading">Loading your dashboard…</div></main>;
  if (error) return <main className="page"><div className="alert alert-error">{error}</div></main>;

  return (
    <main className="page">
      <h1>{user.name}&rsquo;s dashboard</h1>
      <p className="lede">Track your reports, claim requests, and recovery status. Emails stay hidden from public listings.</p>
      {notice && <div className="alert alert-success">{notice}</div>}

      <section className="section">
        <h2 className="section-title">My reports</h2>
        {data.reports.length === 0 ? (
          <div className="empty">You have not posted a report yet.</div>
        ) : (
          data.reports.map((report) => (
            <article className="card" key={report._id} style={{ marginBottom: 10 }}>
              <div className="card-body">
                <StatusBadge type={report.type} /> <StatusBadge status={report.status} />
                <h3>
                  <Link to={`/items/${report._id}`}>{report.itemName}</Link>
                </h3>
                <p className="muted">{report.location}</p>
              </div>
            </article>
          ))
        )}
      </section>

      <section className="section">
        <h2 className="section-title">Incoming claims</h2>
        {data.incomingClaims.length === 0 ? (
          <div className="empty">No one has claimed your reports yet.</div>
        ) : (
          data.incomingClaims.map((claim) => (
            <article className="card" key={claim._id} style={{ marginBottom: 10 }}>
              <div className="card-body">
                <StatusBadge status={claim.status} />
                <p>
                  {claim.claimant?.name} on <Link to={`/items/${claim.report?._id}`}>{claim.report?.itemName}</Link>
                </p>
                <p>{claim.ownershipProof}</p>
                {claim.status === "pending" && (
                  <div className="pill-row">
                    <button className="btn btn-success" onClick={() => act(claim._id, "approve")}>
                      Approve
                    </button>
                    <button className="btn btn-danger" onClick={() => act(claim._id, "reject")}>
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </section>

      <section className="section">
        <h2 className="section-title">My claim requests</h2>
        {data.myClaims.length === 0 ? (
          <div className="empty">You have not submitted any claims.</div>
        ) : (
          data.myClaims.map((claim) => (
            <article className="card" key={claim._id} style={{ marginBottom: 10 }}>
              <div className="card-body">
                <StatusBadge status={claim.status} />
                <p>
                  <Link to={`/items/${claim.report?._id}`}>{claim.report?.itemName}</Link>
                </p>
                {claim.status === "approved" && (
                  <button className="btn btn-primary" onClick={() => act(claim._id, "complete")}>
                    Mark recovered
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}

import { Link } from "react-router-dom";
import { StatusBadge } from "./StatusBadge.jsx";

export function ItemCard({ item, suggestion }) {
  return (
    <article className={`card ${suggestion ? "match-card" : ""}`}>
      <div className="thumb">
        {item.photoUrl ? <img src={item.photoUrl} alt={item.itemName} /> : <span>{item.category}</span>}
      </div>
      <div className="card-body">
        <div className="pill-row" style={{ marginTop: 0 }}>
          <StatusBadge type={item.type} />
          <StatusBadge status={item.status} />
        </div>
        <h3 style={{ margin: "8px 0 4px" }}>{item.itemName}</h3>
        <p className="muted">
          {item.location} · {item.category}
        </p>
        {suggestion && <p className="alert alert-info">{item.suggestionLabel}</p>}
        <Link to={`/items/${item._id}`}>View details</Link>
      </div>
    </article>
  );
}

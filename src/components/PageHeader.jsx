export default function PageHeader({ kicker, title, desc, action = null }) {
  return (
    <div className="pagehead">
      <div>
        <div className="eyebrow">{kicker}</div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  );
}

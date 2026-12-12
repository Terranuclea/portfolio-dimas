const items = [
  "Geoscience R&D",
  "Geospatial technology",
  "Energy exploration",
  "Geothermal",
  "AI agents",
  "Model Context Protocol",
  "ETL pipelines",
  "Embedded systems",
  "Paper & business-case competition",
  "OHS / K3 Umum",
];

export default function Ticker() {
  const row = [...items, ...items];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {row.map((t, i) => (
          <span key={`${t}-${i}`} className="ticker-item mono">
            {t}
            <span className="sep" aria-hidden="true">
              /
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

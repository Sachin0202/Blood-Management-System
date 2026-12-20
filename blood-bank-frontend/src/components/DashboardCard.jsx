function DashboardCard({ label, value, note, icon, tone = 'red' }) {
  return (
    <article className={`metric-card tone-${tone}`}>
      <div className="metric-card-top">
        <span className="metric-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="metric-note">{note}</span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
    </article>
  )
}

export default DashboardCard

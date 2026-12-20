function PageState({ error, loading, children }) {
  if (loading) {
    return (
      <div className="state-card" role="status">
        <span className="spinner" />
        <span>Loading your blood bank data…</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-error" role="alert">
        <strong>We couldn’t load this information.</strong>
        <span>{error}</span>
      </div>
    )
  }

  return children
}

export default PageState

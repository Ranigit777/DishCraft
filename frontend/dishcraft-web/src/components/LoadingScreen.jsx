export function LoadingScreen({ label = 'Loading…' }) {
  return (
    <div className="container" style={{ padding: '36px 0' }}>
      <div
        className="card"
        style={{
          padding: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          justifyContent: 'center',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 16,
            height: 16,
            borderRadius: 999,
            border: '2px solid rgba(255,255,255,0.2)',
            borderTopColor: 'rgba(255,255,255,0.75)',
            display: 'inline-block',
            animation: 'spin 0.9s linear infinite',
          }}
        />
        <span className="muted">{label}</span>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}


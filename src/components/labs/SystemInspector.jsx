const PANELS = [
  ['Browser', 'browser'],
  ['Request', 'request'],
  ['Backend Decision', 'backendDecision'],
  ['Mock Database', 'databaseChanges'],
  ['Response', 'response'],
  ['UI', 'ui'],
]

export default function SystemInspector({ trace, history = [] }) {
  return (
    <section
      className="system-inspector pixel-frame"
      aria-labelledby="system-inspector-title"
    >
      <header>
        <div>
          <span>SYSTEM INSPECTOR</span>
          <h2 id="system-inspector-title">Browser → Backend → Mock DB</h2>
        </div>
        <small>{history.length} actions</small>
      </header>
      {!trace && (
        <p>กดรันภารกิจ แล้วทดลองหน้าเว็บเพื่อดูเส้นทางข้อมูล</p>
      )}
      {trace && (
        <>
          <div className="system-inspector__flow">
            {PANELS.map(([label, key]) => (
              <article key={key}>
                <h3>{label}</h3>
                <pre>{JSON.stringify(trace[key], null, 2)}</pre>
              </article>
            ))}
          </div>
          <section aria-label="Security findings">
            <h3>Security Findings</h3>
            {trace.securityFindings.length === 0
              ? <p>✓ Action นี้ไม่พบ policy violation</p>
              : (
                  <ul>
                    {trace.securityFindings.map((item) => (
                      <li key={item.id}>{item.message}</li>
                    ))}
                  </ul>
                )}
          </section>
        </>
      )}
    </section>
  )
}

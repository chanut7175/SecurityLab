import ThemeToggle from './ThemeToggle'
import { ByteGuardian } from './PixelArt'

export default function GameShell({ view, setView, progress, bossUnlocked = false, theme, onToggleTheme, children }) {
  const { xp, cleared, total } = progress
  const nav = [
    ['map', '▦', 'แผนที่โลก'],
    ['island', '<>', 'เกาะปัจจุบัน'],
    ['project', '♛', 'Final Boss'],
    ['glossary', '?', 'คลังคำศัพท์'],
  ]

  return (
    <div className="game-shell app-shell">
      <header className="system-bar">
        <button className="pixel-logo" type="button" onClick={() => setView('map')} aria-label="กลับสู่แผนที่โลก">SECURE QUEST</button>
        <span className="system-status">SYSTEM STATUS: <strong>พร้อมทำภารกิจ</strong></span>
        <div className="system-actions">
          <span className="xp-counter">⚡ {xp.toLocaleString()} XP</span>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </header>
      <aside className="game-sidebar">
        <h2>เมนูภารกิจ</h2>
        <div className="guardian-card"><ByteGuardian size="small" /><span>Byte Guardian</span></div>
        <nav aria-label="เมนูหลัก">
          {nav.map(([id, icon, label]) => {
            const locked = id === 'project' && !bossUnlocked
            return (
              <button
                className={`${view === id ? 'active' : ''}${locked ? ' is-locked' : ''}`.trim()}
                type="button"
                key={id}
                onClick={() => {
                  if (!locked) setView(id)
                }}
                aria-label={locked ? `${label} ล็อกอยู่` : label}
                aria-disabled={locked || undefined}
                disabled={locked}
              >
                <span aria-hidden="true">{locked ? '🔒' : icon}</span>
                <span>{label}</span>
                {locked && <small>ล็อกอยู่</small>}
              </button>
            )
          })}
        </nav>
        <div className="sidebar-progress"><span>ภารกิจสำเร็จ</span><strong>{cleared}/{total}</strong></div>
      </aside>
      <main className="game-stage">{children}</main>
      <footer className="game-footer"><span>SECURE QUEST SYSTEM</span><span>ข้อมูลจำลอง · React + Express</span></footer>
    </div>
  )
}

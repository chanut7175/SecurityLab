import ThemeToggle from './ThemeToggle'
import { ByteGuardian } from './PixelArt'

export default function GameShell({ view, setView, progress, theme, onToggleTheme, children }) {
  const { xp, cleared, total } = progress
  const nav = [
    ['map', '▦', 'แผนที่โลก'],
    ['lab', '<>', 'Lab ปัจจุบัน'],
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
          {nav.map(([id, icon, label]) => (
            <button className={view === id ? 'active' : ''} type="button" key={id} onClick={() => setView(id)} aria-label={label}>
              <span aria-hidden="true">{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="sidebar-progress"><span>ภารกิจสำเร็จ</span><strong>{cleared}/{total}</strong></div>
      </aside>
      <main className="game-stage">{children}</main>
      <footer className="game-footer"><span>SECURE QUEST SYSTEM</span><span>ข้อมูลจำลอง · Frontend-only</span></footer>
    </div>
  )
}
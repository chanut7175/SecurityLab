export default function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark'
  const label = dark ? 'เปลี่ยนเป็นโหมดกลางวัน' : 'เปลี่ยนเป็นโหมดกลางคืน'

  return (
    <button
      className="theme-toggle pixel-button"
      type="button"
      aria-label={label}
      aria-pressed={dark}
      onClick={onToggle}
    >
      <span aria-hidden="true">{dark ? '☾' : '☀'}</span>
      <span>{dark ? 'NIGHT' : 'LIGHT'}</span>
    </button>
  )
}
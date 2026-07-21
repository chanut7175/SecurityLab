const BIOME_SYMBOLS = {
  input: '01',
  identity: '02',
  access: '03',
  session: '04',
  ops: '05',
  boss: 'B',
}

export function ByteGuardian({ size = 'medium' }) {
  return (
    <svg className={`byte-guardian byte-guardian--${size}`} viewBox="0 0 96 96" role="img" aria-label="Byte Guardian">
      <path className="guardian-shadow" d="M20 78h56v8H20z" />
      <path className="guardian-body" d="M24 20h48v8h8v40h-8v8H24v-8h-8V28h8z" />
      <path className="guardian-screen" d="M28 32h40v28H28z" />
      <path className="guardian-eye" d="M36 40h8v8h-8zm16 0h8v8h-8z" />
      <path className="guardian-spark" d="M72 8h8v8h8v8h-8v8h-8v-8h-8v-8h8z" />
    </svg>
  )
}

export function BiomeEmblem({ biome, label }) {
  return (
    <span className={`biome-emblem biome-emblem--${biome}`} role="img" aria-label={label}>
      {BIOME_SYMBOLS[biome] ?? '?'}
    </span>
  )
}
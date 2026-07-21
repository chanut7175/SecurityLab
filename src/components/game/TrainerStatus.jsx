import { ByteGuardian } from './PixelArt'

export default function TrainerStatus({ completedCount, total, xp }) {
  const rank = completedCount >= total ? 'MASTER' : completedCount >= 15 ? 'ACE' : completedCount >= 5 ? 'SCOUT' : 'ROOKIE'

  return (
    <article className="trainer-status pixel-frame">
      <h2>สถานะผู้ฝึก</h2>
      <ByteGuardian size="medium" />
      <dl>
        <div><dt>RANK</dt><dd>{rank}</dd></div>
        <div><dt>XP</dt><dd>{xp.toLocaleString()}</dd></div>
        <div><dt>MISSION</dt><dd>{completedCount}/{total}</dd></div>
      </dl>
    </article>
  )
}
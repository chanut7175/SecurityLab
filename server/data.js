import { scryptSync, timingSafeEqual } from 'node:crypto'

export const MOCK_CREDENTIALS = Object.freeze({
  username: 'alice',
  password: 'TrainingOnly!2026',
})

const PASSWORD_SALT = 'secure-quest-training-alice-v1'
const PASSWORD_HASH = scryptSync(MOCK_CREDENTIALS.password, PASSWORD_SALT, 64).toString('hex')

const SEED_DATA = Object.freeze({
  users: [
    {
      id: 'user-alice',
      username: 'alice',
      displayName: 'Alice',
      role: 'member',
      passwordSalt: PASSWORD_SALT,
      passwordHash: PASSWORD_HASH,
    },
  ],
  documents: [
    { id: 'doc-public', ownerId: 'user-alice', title: 'Security Checklist', visibility: 'public' },
    { id: 'doc-private', ownerId: 'user-alice', title: 'Private Draft', visibility: 'private' },
  ],
  comments: [
    { id: 'comment-welcome', author: 'Byte Guardian', text: 'ยินดีต้อนรับสู่พื้นที่ฝึกแบบข้อมูลจำลอง' },
  ],
})

export function createInitialData() {
  return structuredClone(SEED_DATA)
}

export function resetData(target) {
  const fresh = createInitialData()
  for (const key of Object.keys(target)) delete target[key]
  Object.assign(target, fresh)
  return target
}

export function verifyMockLogin(users, username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') return null
  const user = users.find((candidate) => candidate.username === username.trim().toLowerCase())
  if (!user) return null

  const actual = scryptSync(password, user.passwordSalt, 64)
  const expected = Buffer.from(user.passwordHash, 'hex')
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null

  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  }
}

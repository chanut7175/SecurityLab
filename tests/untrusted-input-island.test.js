import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { untrustedInputIsland } from '../src/data/islands/untrusted-input.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

function solutionFor(exercise) {
  return new Function(`${exercise.solution}; return ${exercise.functionName};`)()
}

test('defines the approved Untrusted Input curriculum', () => {
  assert.equal(untrustedInputIsland.id, 'untrusted-input')
  assert.deepEqual(untrustedInputIsland.exercises.map((exercise) => exercise.functionName), [
    'validateProfileRequest',
    'allowlistedSort',
    'renderCommentText',
    'buildUserLookup',
    'resolveDownloadPath',
  ])
  assert.deepEqual(untrustedInputIsland.exercises.map((exercise) => exercise.layer), [
    'server', 'server', 'browser', 'server', 'server',
  ])
  assert.ok(untrustedInputIsland.theory.sections.some(
    (section) => section.title === 'Validation vs Sanitization vs Encoding',
  ))
})

test('gives Island 1 Coach steps stable edit links and syntax meanings', () => {
  const [inputValidation, inputAllowlist] = untrustedInputIsland.exercises

  assert.equal(inputValidation.guide.steps[0].id, 'prepare-input')
  assert.equal(inputValidation.guide.steps[0].editablePointId, undefined)
  assert.equal(inputValidation.guide.steps[1].editablePointId, 'profile-validity')
  assert.equal(inputValidation.tests[1].guideStepId, 'combine-validation')
  assert.match(inputAllowlist.guide.steps[2].syntaxMeaning, /true|false/)
})

test('ships secure official solutions for all five Untrusted Input Labs', () => {
  const [validate, sort, render, query, path] = untrustedInputIsland.exercises.map(solutionFor)

  assert.deepEqual(validate({ name: '  Nut  ', age: '18' }), {
    ok: true,
    value: { name: 'Nut', age: 18 },
  })
  assert.deepEqual(validate({ name: ' A ', age: 12 }), {
    ok: false,
    value: { name: 'A', age: 12 },
  })
  assert.deepEqual(sort({ query: { sort: 'popular' } }), { ok: true, sort: 'popular' })
  assert.deepEqual(sort({ query: { sort: 'name; DROP TABLE users' } }), { ok: false, sort: 'newest' })
  assert.deepEqual(render({ comment: '<script>alert(1)</script>' }), {
    sink: 'textContent',
    text: '<script>alert(1)</script>',
  })
  assert.deepEqual(query({ body: { email: ' NUT@EXAMPLE.COM ' } }), {
    text: 'SELECT id, email FROM users WHERE email = ?',
    values: ['nut@example.com'],
  })
  assert.deepEqual(path('/srv/downloads', { query: { filename: 'guide.pdf' } }), {
    ok: true,
    path: '/srv/downloads/guide.pdf',
  })
  assert.deepEqual(path('/srv/downloads', { query: { filename: '../secret.txt' } }), { ok: false, path: null })
})

test('gives every Island 1 Quiz choice explanatory feedback', () => {
  assert.equal(untrustedInputIsland.quiz.length, 5)
  for (const question of untrustedInputIsland.quiz) {
    assert.equal(question.choices.length, 4)
    assert.ok(question.choices.every((choice) => choice.feedback.length > 0))
  }
})

test('keeps every Untrusted Input mission focused on a beginner Security decision', () => {
  untrustedInputIsland.exercises.forEach((exercise, exerciseIndex) => {
    assertBeginnerLabContract(exercise, exerciseIndex)
  })
})

test('keeps Island 1 Goals behavior-oriented without exposing answer syntax', () => {
  const [profile, sort, render, query, path] = untrustedInputIsland.exercises

  assert.doesNotMatch(profile.objective, /trim|Number|\{\s*ok\s*,\s*value\s*\}/)
  assert.match(profile.objective, /ชื่อ 2–40 ตัว/)
  assert.match(profile.objective, /อายุจำนวนเต็ม 13–120/)

  assert.match(sort.objective, /newest, oldest หรือ popular/)

  assert.match(render.objective, /ข้อความธรรมดา/)
  assert.match(render.objective, /ไม่ตีความ.*HTML/)
  assert.match(render.objective, /รักษาข้อความเดิม/)
  assert.doesNotMatch(render.objective, /textContent/)

  assert.match(query.objective, /Email/)
  assert.match(query.objective, /ไม่สามารถเปลี่ยนโครงสร้าง SQL/)
  assert.doesNotMatch(query.objective, /\?|params|values/i)

  assert.match(path.objective, /\.\./)
  assert.match(path.objective, /\//)
  assert.match(path.objective, /\\/)
  assert.doesNotMatch(path.objective, /separator/i)
})

test('teaches why a text sink is safer than an HTML sink in Mission 3', () => {
  const mission = untrustedInputIsland.exercises[2]
  const explain = Object.fromEntries(mission.syntax)
  const commentField = mission.dataContract.parameters
    .flatMap((parameter) => parameter.fields)
    .find((field) => field.path === 'response.comment')

  assert.match(commentField.description, /untrusted text/)
  assert.match(explain.Sink, /จุด.*ข้อมูล.*เขียน|จุด.*ข้อมูล.*แสดง/)
  assert.match(explain.innerHTML, /ตีความ.*HTML/)
  assert.match(explain.textContent, /ข้อความ/)
  assert.match(explain.textContent, /ไม่ตีความ.*HTML/)
  assert.equal(mission.dataContract.branches[0].expected['result.sink'], 'textContent')
})

test('uses values as the only collection term throughout Mission 4 curriculum data', () => {
  const mission = untrustedInputIsland.exercises[3]
  const serializedMission = JSON.stringify(mission)
  const legacySource = readFileSync(
    new URL('../src/data/islands/untrusted-input.js', import.meta.url),
    'utf8',
  )
  const mission4Source = legacySource.slice(
    legacySource.indexOf("id: 'input-4-sql'"),
    legacySource.indexOf("id: 'input-5-path'"),
  )

  assert.doesNotMatch(serializedMission, /params/i)
  assert.doesNotMatch(mission4Source, /\bparams\b/i)
  assert.match(mission.starterCode, /const values = \[\]/)
  assert.match(mission.starterCode, /return \{ text, values \}/)
  assert.match(mission.solution, /const values = \[normalizedEmail\]/)
  assert.match(mission.solution, /return \{ text, values \}/)
  assert.equal(mission.dataContract.returns.displayShape, '{ text, values }')
  assert.ok(mission.dataContract.returns.fields.some(
    (field) => field.path === 'result.values',
  ))
  assert.ok(mission.dataContract.examples.every(
    (example) => Array.isArray(example.output.values),
  ))
  assert.ok(mission.tests.every(
    (testCase) => Array.isArray(testCase.expected.values),
  ))
})

test('shows SQL Template and Values as separate beginner concepts in Mission 4', () => {
  const mission = untrustedInputIsland.exercises[3]
  const explain = Object.fromEntries(mission.syntax)
  const serializedMission = JSON.stringify(mission)

  assert.equal(explain['SQL Template'], 'SELECT id, email FROM users WHERE email = ?')
  assert.match(explain['? placeholder'], /database driver.*ผูก/)
  assert.equal(explain.Values, '["nut@example.com"]')
  assert.doesNotMatch(serializedMission, /Parameterization is not Sanitization/i)
  assert.doesNotMatch(serializedMission, /parameterization ไม่ใช่ sanitization/i)
})

test('connects Mission 5 terminology and examples to one containment policy', () => {
  const mission = untrustedInputIsland.exercises[4]
  const explain = Object.fromEntries(mission.syntax)
  const examplesByLabel = new Map(
    mission.dataContract.examples.map((example) => [example.label, example.output]),
  )

  assert.match(explain['Path Traversal'], /\.\.\/secret\.txt/)
  assert.match(explain['Path Traversal'], /ออกจาก.*directory/)
  assert.match(explain['Folder separator'], /\/.*\\|\\.*\//)
  assert.match(explain.Containment, /\/srv\/downloads/)
  assert.match(explain.Containment, /ภายใน|อยู่ใน/)
  assert.match(mission.explanation, /เป้าหมายเดียว|กฎเดียว/)
  assert.match(mission.explanation, /พื้นที่ดาวน์โหลด/)
  assert.deepEqual(
    examplesByLabel.get('ยอมรับ: guide.pdf → /srv/downloads/guide.pdf'),
    { ok: true, path: '/srv/downloads/guide.pdf' },
  )
  assert.deepEqual(
    examplesByLabel.get('ปฏิเสธ: ../secret.txt → path = null'),
    { ok: false, path: null },
  )
  assert.ok(mission.tests.some(
    (testCase) => testCase.label === 'ยอมรับ: guide.pdf → /srv/downloads/guide.pdf',
  ))
  assert.ok(mission.tests.some(
    (testCase) => testCase.label === 'ปฏิเสธ: ../secret.txt → path = null',
  ))
})

test('preserves Island 1 difficulty, TODO count, and progression', () => {
  assert.deepEqual(
    untrustedInputIsland.exercises.map((exercise) => exercise.difficulty),
    [1, 1, 2, 2, 2],
  )
  assert.deepEqual(
    untrustedInputIsland.exercises.map((exercise) => exercise.learningContract.editablePoints),
    [1, 2, 2, 3, 4],
  )
  assert.deepEqual(
    untrustedInputIsland.exercises.map((exercise) => exercise.progressionLevel),
    ['guided', 'supported', 'applied', 'combined', 'independent'],
  )
})

test('teaches JavaScript backslash escaping only as a supplementary Mission 5 hint', () => {
  const mission = untrustedInputIsland.exercises[4]
  const syntaxHint = mission.hints.find((hint) => hint.includes('escape character'))

  assert.ok(syntaxHint)
  assert.match(syntaxHint, /กฎ syntax ของ JavaScript/)
  assert.match(syntaxHint, /ไม่ใช่กฎ Path Traversal หรือ Security/)
  assert.match(syntaxHint, /backslash \(\\\)/)
  assert.ok(syntaxHint.includes("filename.includes('\\')"))
  assert.ok(syntaxHint.includes("filename.includes('\\\\')"))

  const protectedCurriculum = JSON.stringify({
    concept: mission.concept,
    objective: mission.objective,
    syntax: mission.syntax,
    dataContract: mission.dataContract,
    starterCode: mission.starterCode,
    solution: mission.solution,
    tests: mission.tests,
    editableRegions: mission.editableRegions,
    progressionLevel: mission.progressionLevel,
    difficulty: mission.difficulty,
  })

  assert.doesNotMatch(protectedCurriculum, /escape character/)
  assert.equal((mission.starterCode.match(/TODO\([^)]+\):/g) ?? []).length, 4)
})

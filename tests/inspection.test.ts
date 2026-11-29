import assert from 'node:assert/strict'
import test from 'node:test'
import {
  INITIAL_STATE,
  inspectionReducer,
  parseRoute,
  spacecraftHash,
  stepSelection,
  type InspectionState,
} from '../src/spacecraft/inspectionState.ts'
import { PARTS, PART_IDS } from '../src/spacecraft/parts.ts'

test('starts assembled with nothing selected', () => {
  assert.deepEqual(INITIAL_STATE, { selected: null, exploded: false })
})

test('select picks a component and replaces a previous selection', () => {
  let s = inspectionReducer(INITIAL_STATE, { type: 'select', part: 'engines' })
  assert.equal(s.selected, 'engines')
  s = inspectionReducer(s, { type: 'select', part: 'wings' })
  assert.equal(s.selected, 'wings')
})

test('toggleSelect deselects the same component, selects a different one', () => {
  let s = inspectionReducer(INITIAL_STATE, { type: 'toggleSelect', part: 'cockpit' })
  assert.equal(s.selected, 'cockpit')
  s = inspectionReducer(s, { type: 'toggleSelect', part: 'cockpit' })
  assert.equal(s.selected, null)
  s = inspectionReducer(s, { type: 'toggleSelect', part: 'tail' })
  assert.equal(s.selected, 'tail')
})

test('unknown part ids are ignored', () => {
  const s = inspectionReducer(INITIAL_STATE, { type: 'select', part: 'antenna' as never })
  assert.equal(s, INITIAL_STATE)
})

test('clearSelection keeps the exploded state', () => {
  const start: InspectionState = { selected: 'wings', exploded: true }
  assert.deepEqual(inspectionReducer(start, { type: 'clearSelection' }), { selected: null, exploded: true })
})

test('exploded view toggles independently of the selection', () => {
  let s = inspectionReducer({ selected: 'engines', exploded: false }, { type: 'toggleExploded' })
  assert.deepEqual(s, { selected: 'engines', exploded: true })
  s = inspectionReducer(s, { type: 'toggleExploded' })
  assert.deepEqual(s, { selected: 'engines', exploded: false })
  s = inspectionReducer(s, { type: 'setExploded', exploded: true })
  assert.equal(s.exploded, true)
})

test('reset returns to the assembled, unselected view', () => {
  assert.deepEqual(inspectionReducer({ selected: 'tail', exploded: true }, { type: 'reset' }), INITIAL_STATE)
})

test('stepSelection cycles through the five components and wraps', () => {
  assert.equal(stepSelection(null, 1), 'fuselage')
  assert.equal(stepSelection(null, -1), 'tail')
  assert.equal(stepSelection('tail', 1), 'fuselage')
  assert.equal(stepSelection('fuselage', -1), 'tail')
  assert.equal(stepSelection('wings', 1), 'cockpit')
})

test('routes: spacecraft page, deep links, and homepage anchors', () => {
  assert.deepEqual(parseRoute('#/spacecraft'), { page: 'spacecraft', part: null })
  assert.deepEqual(parseRoute('#/spacecraft/engines'), { page: 'spacecraft', part: 'engines' })
  assert.deepEqual(parseRoute('#/spacecraft/unknown'), { page: 'spacecraft', part: null })
  assert.deepEqual(parseRoute(''), { page: 'home' })
  assert.deepEqual(parseRoute('#earth'), { page: 'home' })
  assert.deepEqual(parseRoute('#top'), { page: 'home' })
  for (const id of PART_IDS) assert.deepEqual(parseRoute(spacecraftHash(id)), { page: 'spacecraft', part: id })
})

test('every component has complete content and labelled simulated specs', () => {
  assert.deepEqual([...PART_IDS], ['fuselage', 'wings', 'cockpit', 'engines', 'tail'])
  for (const id of PART_IDS) {
    const p = PARTS[id]
    assert.equal(p.id, id)
    for (const field of ['name', 'role', 'purpose', 'contribution', 'fact'] as const) {
      assert.ok(p[field].length > 10 || field === 'name', `${id}.${field}`)
    }
    assert.ok(p.specs.length >= 2, `${id} specs`)
  }
})

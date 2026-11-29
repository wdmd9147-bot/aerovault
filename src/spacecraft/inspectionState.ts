import { PART_IDS, type PartId } from './parts.ts'

/**
 * Pure state + routing logic for the spacecraft inspection page, kept free
 * of React and three.js so it can be unit-tested with `node --test`.
 */

export type InspectionState = {
  selected: PartId | null
  exploded: boolean
}

export type InspectionAction =
  | { type: 'select'; part: PartId }
  | { type: 'toggleSelect'; part: PartId }
  | { type: 'clearSelection' }
  | { type: 'setExploded'; exploded: boolean }
  | { type: 'toggleExploded' }
  | { type: 'reset' }

export const INITIAL_STATE: InspectionState = { selected: null, exploded: false }

export function isPartId(value: unknown): value is PartId {
  return typeof value === 'string' && (PART_IDS as readonly string[]).includes(value)
}

export function inspectionReducer(state: InspectionState, action: InspectionAction): InspectionState {
  switch (action.type) {
    case 'select':
      return isPartId(action.part) ? { ...state, selected: action.part } : state
    case 'toggleSelect':
      if (!isPartId(action.part)) return state
      return { ...state, selected: state.selected === action.part ? null : action.part }
    case 'clearSelection':
      return { ...state, selected: null }
    case 'setExploded':
      return { ...state, exploded: action.exploded }
    case 'toggleExploded':
      return { ...state, exploded: !state.exploded }
    case 'reset':
      return INITIAL_STATE
    default:
      return state
  }
}

/** Select the next/previous part in display order (wraps around). */
export function stepSelection(current: PartId | null, direction: 1 | -1): PartId {
  if (current === null) return direction === 1 ? PART_IDS[0] : PART_IDS[PART_IDS.length - 1]
  const index = PART_IDS.indexOf(current)
  return PART_IDS[(index + direction + PART_IDS.length) % PART_IDS.length]
}

// --- hash routing ---------------------------------------------------------------

export const SPACECRAFT_ROUTE = '#/spacecraft'

export type Route = { page: 'home' } | { page: 'spacecraft'; part: PartId | null }

/**
 * `#/spacecraft` and `#/spacecraft/<part>` open the inspection page; any
 * other hash (including in-page anchors like `#earth`) is the homepage.
 */
export function parseRoute(hash: string): Route {
  const match = /^#\/spacecraft(?:\/([a-z-]+))?\/?$/.exec(hash)
  if (!match) return { page: 'home' }
  return { page: 'spacecraft', part: isPartId(match[1]) ? match[1] : null }
}

export function spacecraftHash(part: PartId | null): string {
  return part ? `${SPACECRAFT_ROUTE}/${part}` : SPACECRAFT_ROUTE
}

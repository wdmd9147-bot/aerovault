import { useCallback, useEffect, useReducer, useRef, useState, type KeyboardEvent } from 'react'
import { InspectionScene, type ViewerControls } from '../scene/spacecraft/InspectionScene'
import {
  INITIAL_STATE,
  inspectionReducer,
  spacecraftHash,
  stepSelection,
} from '../spacecraft/inspectionState'
import { PARTS, PART_IDS, type PartId } from '../spacecraft/parts'
import {
  ArrowLeftIcon,
  CloseIcon,
  ExplodeIcon,
  ResetIcon,
  RotateLeftIcon,
  RotateRightIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from '../ui/icons'
import { markLeftHomepage } from '../ui/useRoute'

/**
 * Interactive inspection of the SMDL-01 concept spaceplane: orbit/zoom
 * viewer, five selectable components with an information panel, and an
 * exploded view. Every 3D gesture has a button alternative (component list,
 * rotate/zoom/reset), and the selection is reflected in the URL
 * (#/spacecraft/<component>) for deep links and sharing.
 */
export function SpacecraftInspection({ routePart }: { routePart: PartId | null }) {
  const [state, dispatch] = useReducer(inspectionReducer, { ...INITIAL_STATE, selected: routePart })
  const [hovered, setHovered] = useState<PartId | null>(null)
  const viewer = useRef<ViewerControls | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const partButtons = useRef<Partial<Record<PartId, HTMLButtonElement | null>>>({})
  const labelRefs = useRef<Partial<Record<PartId, HTMLElement | null>>>({})
  // Called by the 3D scene every frame: move labels without re-rendering.
  const placeLabel = useCallback((part: PartId, x: number, y: number) => {
    const el = labelRefs.current[part]
    if (el) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
  }, [])

  // Move focus to the page heading on arrival (route change).
  useEffect(() => {
    markLeftHomepage()
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  // Browser back/forward between component deep links.
  useEffect(() => {
    if (routePart !== state.selected) {
      dispatch(routePart ? { type: 'select', part: routePart } : { type: 'clearSelection' })
    }
    // Only react to route changes, not to local selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routePart])

  // Keep the URL in step with the selection without adding history entries.
  useEffect(() => {
    const hash = spacecraftHash(state.selected)
    if (window.location.hash !== hash) window.history.replaceState(null, '', hash)
  }, [state.selected])

  // Pointer cursor over selectable parts.
  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  const select = useCallback((part: PartId) => dispatch({ type: 'select', part }), [])
  const selected = state.selected ? PARTS[state.selected] : null

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!direction) return
    event.preventDefault()
    const next = stepSelection(state.selected, direction)
    dispatch({ type: 'select', part: next })
    partButtons.current[next]?.focus()
  }

  return (
    <div className="inspect">
      <div
        className="inspect__viewer"
        role="img"
        aria-label="Interactive 3D model of the SMDL-01 concept spaceplane. Drag to rotate, scroll or pinch to zoom, or use the component list and view controls."
      >
        <InspectionScene
          selected={state.selected}
          hovered={hovered}
          exploded={state.exploded}
          onSelect={select}
          onHover={setHovered}
          apiRef={viewer}
          placeLabel={placeLabel}
        />
        {/* Part labels: positioned every frame by the 3D scene. Decorative
            duplicates of the accessible component list. */}
        <div className="part-labels" aria-hidden="true">
          {PART_IDS.map((id) => (
            <div
              key={id}
              ref={(el) => {
                labelRefs.current[id] = el
              }}
              className="part-label-anchor"
            >
              <span
                className={`part-label${state.exploded || state.selected === id ? ' part-label--visible' : ''}${state.selected === id ? ' part-label--selected' : ''}`}
              >
                {PARTS[id].name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <header className="inspect__header">
        <a className="inspect__back" href="#top">
          <ArrowLeftIcon size={18} />
          Back to home
        </a>
        <p className="inspect__eyebrow">SMDL-01 · Concept spaceplane</p>
        <h1 className="inspect__title" ref={headingRef} tabIndex={-1}>
          Spacecraft inspection
        </h1>
        <p className="inspect__lead">Rotate the craft, select a component, or explode the view to see how it fits together.</p>
      </header>

      <div className="inspect__parts" role="group" aria-label="Spacecraft components" onKeyDown={onListKeyDown}>
        {PART_IDS.map((id, index) => (
          <button
            key={id}
            ref={(el) => {
              partButtons.current[id] = el
            }}
            type="button"
            className="part-chip"
            aria-pressed={state.selected === id}
            onClick={() => dispatch({ type: 'toggleSelect', part: id })}
            onPointerEnter={() => setHovered(id)}
            onPointerLeave={() => setHovered(null)}
          >
            <span className="part-chip__index" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            {PARTS[id].name}
          </button>
        ))}
      </div>

      <section className="inspect__panel" aria-live="polite" aria-labelledby="inspect-panel-title">
        {selected ? (
          <article className="info-panel" key={selected.id}>
            <div className="info-panel__head">
              <div>
                <p className="info-panel__role">{selected.role}</p>
                <h2 className="info-panel__title" id="inspect-panel-title">
                  {selected.name}
                </h2>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label={`Close ${selected.name} details`}
                onClick={() => dispatch({ type: 'clearSelection' })}
              >
                <CloseIcon />
              </button>
            </div>

            <h3 className="info-panel__label">What it does</h3>
            <p>{selected.purpose}</p>
            <h3 className="info-panel__label">How it contributes</h3>
            <p>{selected.contribution}</p>

            <aside className="info-panel__fact">
              <h3 className="info-panel__label">Real-world fact</h3>
              <p>{selected.fact}</p>
            </aside>

            <table className="spec-table">
              <caption>
                <span className="sim-badge">Simulated</span>
                Illustrative values for a fictional craft, not real engineering data.
              </caption>
              <tbody>
                {selected.specs.map((spec) => (
                  <tr key={spec.label}>
                    <th scope="row">{spec.label}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        ) : (
          <div className="info-panel info-panel--empty">
            <h2 className="info-panel__title" id="inspect-panel-title">
              Select a component
            </h2>
            <p>
              Tap a part of the spacecraft or choose one from the list to learn what it does.
              <span className="keyboard-tip"> Use the arrow keys to move through the list.</span>
            </p>
          </div>
        )}
      </section>

      <div className="inspect__toolbar" role="toolbar" aria-label="View controls">
        <button
          type="button"
          className="toolbar-toggle"
          aria-pressed={state.exploded}
          onClick={() => dispatch({ type: 'toggleExploded' })}
        >
          <ExplodeIcon />
          <span>Exploded view</span>
        </button>
        <span className="inspect__toolbar-divider" aria-hidden="true" />
        <button type="button" className="icon-button" aria-label="Rotate left" onClick={() => viewer.current?.rotate(-1)}>
          <RotateLeftIcon />
        </button>
        <button type="button" className="icon-button" aria-label="Rotate right" onClick={() => viewer.current?.rotate(1)}>
          <RotateRightIcon />
        </button>
        <button type="button" className="icon-button" aria-label="Zoom in" onClick={() => viewer.current?.zoom(1)}>
          <ZoomInIcon />
        </button>
        <button type="button" className="icon-button" aria-label="Zoom out" onClick={() => viewer.current?.zoom(-1)}>
          <ZoomOutIcon />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Reset view"
          onClick={() => {
            viewer.current?.reset()
            dispatch({ type: 'reset' })
          }}
        >
          <ResetIcon />
        </button>
      </div>
    </div>
  )
}

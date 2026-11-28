import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode; onError: (error: Error) => void }
type State = { failed: boolean }

/**
 * Catches failures inside the 3D scene (e.g. a texture that fails to load)
 * so the rest of the page keeps working and the overlay can explain why.
 */
export class SceneErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.error('[scene]', error)
    this.props.onError(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

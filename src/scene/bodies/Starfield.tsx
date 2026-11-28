import { Stars } from '@react-three/drei'

/** A faint, static star backdrop that keeps space dark rather than busy. */
export function Starfield() {
  return <Stars radius={300} depth={60} count={6000} factor={4} saturation={0} fade speed={0} />
}

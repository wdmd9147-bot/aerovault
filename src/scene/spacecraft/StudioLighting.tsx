import { Environment, Lightformer } from '@react-three/drei'

/**
 * Studio-style reflections for the spacecraft's metal and glass: light
 * panels rendered once into an environment map inside the scene, so there
 * is no HDR file to download. Shared by the homepage hero and the
 * inspection viewer so the craft looks the same in both.
 */
export function StudioLighting() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} color="#fff4e6" position={[6, 4, -4]} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={5} color="#9cc4ff" position={[-6, 2, -6]} scale={[10, 2, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={[12, 1, 1]} />
      <Lightformer form="rect" intensity={0.6} color="#3a5a9a" position={[0, -6, 4]} rotation-x={-Math.PI / 2} scale={[14, 6, 1]} />
    </Environment>
  )
}

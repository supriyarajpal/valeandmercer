// Ambient declaration for `three` so TypeScript can resolve the module without
// adding the separate @types/three package (the project keeps its dependency
// set minimal). `three` is used only on the client inside the /graph page's
// dynamically-imported graph component; its usage is verified at runtime, so
// the surface below is declared loosely (as `any`) on purpose.
declare module 'three' {
  // Used in type positions.
  export type Scene = any
  export type PerspectiveCamera = any
  export type Object3D = any
  export type Group = any
  export type Mesh = any
  export type Points = any
  export type Sprite = any
  export type Material = any
  export type MeshBasicMaterial = any
  export type SpriteMaterial = any
  export type PointsMaterial = any
  export type Texture = any
  export type CanvasTexture = any
  export type Vector3 = any
  export type Color = any

  // Used in value positions (constructors / enums / helpers).
  export const Group: any
  export const Mesh: any
  export const Points: any
  export const Sprite: any
  export const MeshBasicMaterial: any
  export const SpriteMaterial: any
  export const PointsMaterial: any
  export const SphereGeometry: any
  export const RingGeometry: any
  export const BufferGeometry: any
  export const BufferAttribute: any
  export const CanvasTexture: any
  export const Vector2: any
  export const Vector3: any
  export const Quaternion: any
  export const Box3: any
  export const Color: any
  export const Fog: any
  export const QuadraticBezierCurve3: any
  export const CatmullRomCurve3: any
  export const AdditiveBlending: any
  export const NormalBlending: any
  export const ACESFilmicToneMapping: any
  export const MathUtils: any
}
declare module 'three/examples/jsm/postprocessing/UnrealBloomPass.js' {
  export const UnrealBloomPass: any
}
declare module 'three/examples/jsm/postprocessing/OutputPass.js' {
  export const OutputPass: any
}

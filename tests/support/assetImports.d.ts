// Session Desk: electron-vite resolves `?asset` imports to a file path (libghosttyVtWasmPath.ts).
// The app's tsconfig gets this from electron-vite/node; the tests' program declares only this,
// since electron-vite/node also makes process.env read-only.
declare module '*?asset' {
  const path: string
  export default path
}

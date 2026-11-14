// The package's bundled declaration is ambient rather than an ES module.
declare module '@mixmark-io/domino' {
  export function createWindow(html: string): { document: Document };
}

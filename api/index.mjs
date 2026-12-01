// Vercel serverless entry point for Angular SSR.
//
// Vercel's Angular framework preset only serves the static `browser/` output
// and never deploys the `server/` bundle, so on-demand routes (RenderMode.Server)
// 404 on direct load. This function bridges Vercel to the Angular server engine:
// vercel.json rewrites the paths that need the server here, and we hand the
// request to `reqHandler` (createNodeRequestHandler) exported by src/server.ts.
//
// Only those paths: the RenderMode.Server routes and /sitemap.xml. Everything
// else that isn't a file gets the static client shell (`index.csr.html`), which
// is what this function used to answer for them anyway: until 2026-12 every
// client route and every bot probing /wp-login.php ran it, at 50 ms of CPU a
// call and 280 ms from cold, on a plan that pauses the site when CPU runs out.
// scripts/check-ssr-rewrites.js fails the build if a RenderMode.Server route
// has no rewrite, because that route would quietly lose its server rendering.
//
// The import is a runtime `import()` (not a static import) so Vercel's build-time
// file tracing doesn't try to resolve dist/ before `ng build` has produced it.
// Hoisting it to a module-level promise warms the import during cold start in
// parallel with function init, instead of blocking the first request on it.
const reqHandlerPromise = import('../dist/Civica/server/server.mjs').then(
  (m) => m.reqHandler,
);

export default async (req, res) => {
  const reqHandler = await reqHandlerPromise;
  return reqHandler(req, res);
};

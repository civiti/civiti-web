// Fails the build when a RenderMode.Server route has no rewrite to /api in
// vercel.json.
//
// Vercel has no Angular SSR adapter, so api/index.mjs is the only way a request
// reaches the server bundle, and vercel.json decides which paths go there.
// Everything else that isn't a file gets the static client shell. A server
// route missing from vercel.json would still load, rendered in the browser,
// with no server HTML and no Open Graph tags: nothing visibly breaks, so
// nothing but this check would notice.

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const routesFile = path.join(root, 'src/app/app.routes.server.ts');
const vercelFile = path.join(root, 'vercel.json');

const routes = fs.readFileSync(routesFile, 'utf8');
const serverPaths = [];
const routePattern = /path:\s*'([^']*)'\s*,\s*renderMode:\s*RenderMode\.Server\b/g;
for (let match = routePattern.exec(routes); match; match = routePattern.exec(routes)) {
  serverPaths.push('/' + match[1]);
}

if (serverPaths.length === 0) {
  console.error(
    'check-ssr-rewrites: found no RenderMode.Server route in app.routes.server.ts.',
  );
  console.error(
    'If the file changed shape, update the pattern in scripts/check-ssr-rewrites.js.',
  );
  process.exit(1);
}

const { rewrites = [] } = JSON.parse(fs.readFileSync(vercelFile, 'utf8'));
const toServer = new Set(
  rewrites.filter((r) => r.destination === '/api').map((r) => r.source),
);

const missing = serverPaths.filter((p) => !toServer.has(p));
if (missing.length > 0) {
  console.error(
    'check-ssr-rewrites: these RenderMode.Server routes have no rewrite to /api in vercel.json:',
  );
  missing.forEach((p) => console.error('  ' + p));
  console.error(
    'Add { "source": "<path>", "destination": "/api" } above the catch-all rewrite.',
  );
  process.exit(1);
}

console.log(
  'check-ssr-rewrites: ' + serverPaths.join(', ') + ' are rewritten to /api.',
);

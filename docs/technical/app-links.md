# Links that open the iPhone app

Issue links on civiti.ro open the Civiti app on an iPhone that has it. Everything else, and every
phone without the app, stays in the browser.

| Address | Opens |
|---|---|
| `/issue/{id}` | app |
| `/issues/{id}` (petitions sent by older app versions) | app |
| `/issue/{id}/edit`, `/issue/{id}.md`, and the same under `/issues/` | browser |
| `/issues` and all other pages | browser |

## Where it is set

- `public/.well-known/apple-app-site-association` holds the rules. The first match wins, so the
  `exclude` rules come first. `?*` means at least one character, which keeps `/issues` and
  `/issues/` in the browser. The name has no extension; Apple requires that.
- `vercel.json` sets its `Content-Type` to `application/json`, because Vercel can't tell the type
  from a name without an extension. Vercel serves the file before the rewrite to the SSR function.
- The app declares `applinks:civiti.ro` and maps the address to a screen, see civiti-mobile
  (`app.config.ts`, `utils/rewrite-web-link.ts`). A new kind of link needs a change in both places.
- `src/app/apple-app-links.spec.ts` checks the rules.

`npm run serve:ssr:Civica` answers this address with a redirect, because Express skips folders
whose name starts with a dot. Check it on a deployment instead.

## After a deployment

```bash
# 200, content-type: application/json, no redirect
curl -sSI https://civiti.ro/.well-known/apple-app-site-association
# Apple's copy, the one phones read
curl -sS https://app-site-association.cdn-apple.com/a/v1/civiti.ro
```

Apple fetches the file within 24 hours and its copy can't be cleared by hand. A phone reads that
copy when the app is installed, then about once a week, so reinstall the app to pick up a change
([Apple TN3155](https://developer.apple.com/documentation/technotes/tn3155-debugging-universal-links)).
Test by tapping a link in Notes or Messages, not by typing the address in Safari.

Android needs its own file, `assetlinks.json`, with the fingerprint of the app's signing key. It is
not there yet because the Android app has no signing key.

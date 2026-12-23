/**
 * public/.well-known/apple-app-site-association decides which civiti.ro links
 * open the iPhone app. Apple ignores a file it can't read without telling
 * anyone, so the rules are checked here. `opensApp` follows Apple's documented
 * matching: `*` is any text, `?` is one character, and the first match wins.
 */
interface LinkRule {
  '/': string;
  exclude?: boolean;
}

function opensApp(rules: LinkRule[], path: string): boolean {
  const rule = rules.find(({ '/': pattern }) => {
    const regex = pattern
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.');
    return new RegExp(`^${regex}$`).test(path);
  });
  return !!rule && !rule.exclude;
}

describe('Apple app links', () => {
  const id = '5f0c2a1e-1111-4222-8333-444455556666';
  let rules: LinkRule[];

  beforeAll(async () => {
    const file = await (await fetch('/.well-known/apple-app-site-association')).json();
    expect(file.applinks.details[0].appIDs).toEqual(['BSY36H5S97.com.sorvas.civiti']);
    rules = file.applinks.details[0].components;
  });

  it('opens issue links in the app', () => {
    for (const path of [`/issue/${id}`, `/issue/${id}/`, `/issues/${id}`]) {
      expect(opensApp(rules, path)).withContext(path).toBeTrue();
    }
  });

  it('keeps every other page in the browser', () => {
    for (const path of ['/', '/issues', '/issues/', '/issue/', `/issue/${id}.md`, `/issue/${id}/edit`, `/issues/${id}.md`, `/issues/${id}/edit`, `/edit-issue/${id}`, '/stergere-cont']) {
      expect(opensApp(rules, path)).withContext(path).toBeFalse();
    }
  });
});

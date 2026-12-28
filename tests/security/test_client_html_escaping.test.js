const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { stripTypeScriptTypes } = require('node:module');

const src = path.join(__dirname, '..', '..', 'apps', 'frontend', 'src');

test('community links reject other origins and script URLs', () => {
  const code = stripTypeScriptTypes(fs.readFileSync(path.join(src, 'features/community/links.ts'), 'utf8'));
  const context = { URL, location: { origin: 'https://oj.example.test' } };
  vm.createContext(context);
  vm.runInContext(code.replace(/^export /gm, ''), context);
  expect(context.communityLink('javascript:alert(1)')).toBe('');
  expect(context.communityLink('//evil.example/path')).toBe('');
  expect(context.communityLink('/profile/user')).toBe('/profile/user');
  expect(context.communityId('1);alert(1)//')).toBe(0);
});

// React escapes text, so user content can only become HTML through these APIs.
test('only the sanitizing Markdown component injects HTML', () => {
  const files = fs.readdirSync(src, { recursive: true }).filter(file => /\.tsx?$/.test(file));
  const raw = files.filter(file => /dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|document\.write/
    .test(fs.readFileSync(path.join(src, file), 'utf8')));
  expect(raw.map(file => path.basename(file))).toEqual(['Markdown.tsx']);
  expect(fs.readFileSync(path.join(src, raw[0]), 'utf8')).toContain('DOMPurify.sanitize(marked.parse(');
});

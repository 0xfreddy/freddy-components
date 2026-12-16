import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const { items } = JSON.parse(read("registry.json"));
assert(
  items.length && new Set(items.map((item) => item.name)).size === items.length,
);
for (const item of items) {
  const built = JSON.parse(read("public/r/" + item.name + ".json"));
  assert.equal(built.name, item.name);
  assert.equal(built.files.length, item.files.length);
  for (const file of item.files) {
    assert.match(file.path, /^registry\/[a-z0-9./-]+$/);
    assert(!file.path.includes(".."));
    const code = read(file.path);
    assert.equal(built.files.find((f) => f.path === file.path)?.content, code);
    assert.doesNotMatch(
      code,
      /\/Users\/|\/api\/waitlist|dayframe:smooth-scroll|purple_flower|\/flowers\/|\/desktop-previews\//,
    );
  }
  console.log(item.name, "verified");
}

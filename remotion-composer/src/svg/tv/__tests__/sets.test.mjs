import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "./render.mjs";

const SETS = ["Station", "EmptyStation", "LivingRoom", "Classroom", "Street", "Countryside"];
const INDOOR = ["LivingRoom", "Classroom"];
const IMPORTS = `import { Shot } from "./Shot"; ${SETS.map((n) => `import { ${n} } from "./sets/${n}";`).join(" ")}`;
const shot = (set, light, size = "wide") => `<Shot size="${size}" on={{x:300,y:690}} light="${light}" t={1.3} set={${set}}>{null}</Shot>`;
const LIGHTS = ["day", "sunset", "night-rain"];

test("every place draws cleanly in every light, and two lights can share a page", async () => {
  for (const set of SETS) {
    const html = await render(LIGHTS.map((light) => shot(set, light)).join("") + shot(set, "day", "close"), IMPORTS);
    assert.ok(!/NaN|undefined|Infinity/.test(html), set);
    assert.deepEqual(html.match(/fill="#[0-9a-f]{8}"/g), null, `${set}: a shade you can see through shows what is behind it`);
    const drawn = new Map();
    for (const [, tag, id, body] of html.matchAll(/<(clipPath|linearGradient|radialGradient) id="([^"]+)"[^>]*>(.*?)<\/\1>/g)) {
      assert.ok(!drawn.has(id) || drawn.get(id) === body, `${set}: ${tag} ${id} means two different things`);
      drawn.set(id, body);
    }
    for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(drawn.has(id), `${set}: nothing is called ${id}`);
  }
});

test("rain stays outside: indoors it is only seen through the window", async () => {
  // Rain on the lens comes after the scene; rain behind a window comes before the wall.
  const rain = 'stroke="#dbe7ff"';
  for (const set of SETS) {
    const html = await render(shot(set, "night-rain"), IMPORTS);
    const wall = html.indexOf('data-part="wall"');
    assert.ok(html.includes(rain), `${set}: no rain at all`);
    if (INDOOR.includes(set)) assert.ok(wall > 0 && html.lastIndexOf(rain) < wall, `${set}: rain inside`);
    assert.ok(!(await render(shot(set, "day"), IMPORTS)).includes(rain), `${set}: rain on a sunny day`);
  }
});

test("the empty station is the same station without its train", async () => {
  const [full, empty] = await Promise.all(["Station", "EmptyStation"].map((set) => render(shot(set, "day"), IMPORTS)));
  assert.ok(full.includes("MÂY 07") && !empty.includes("MÂY 07"));
  assert.ok(empty.includes("GA MÂY"));
});

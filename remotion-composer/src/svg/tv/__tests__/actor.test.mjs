import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "./render.mjs";

const mouth = (face) => render(`<Mouth x={0} y={0} face={${face}} />`, `import { Mouth } from "./face";`);

test("a speaker's mouth is shut in pauses whatever the mood", async () => {
  for (const mood of ["normal", "happy", "worried", "surprised"]) {
    const html = await mouth(`{ mood: "${mood}", mouth: "closed" }`);
    assert.ok(html.includes("<path") && !html.includes("#8c2f2b"), mood);
  }
  assert.ok((await mouth(`{ mood: "happy" }`)).includes("#8c2f2b"), "someone who is not speaking may grin");
});

test("where someone stands does not change when they blink or breathe", async () => {
  const at = async (x) => (await render(`<Actor who={girl} x={${x}} view="side" face={{ mood: "normal" }} t={0.2} />`,
    `import { Actor } from "./Actor"; import { girl } from "./cast/girl";`)).replace(`translate(${x} `, "translate(X ");
  assert.equal(await at(-200), await at(640));
});

test("two stations in different light keep their own sky", async () => {
  const html = await render(
    `<Shot size="wide" on={{x:540,y:960}} light="day" t={0} set={Station}>{null}</Shot><Shot size="wide" on={{x:540,y:960}} light="sunset" t={0} set={Station}>{null}</Shot>`,
    `import { Shot } from "./Shot"; import { Station } from "./sets/Station";`);
  const skies = [...html.matchAll(/<linearGradient id="([^"]*sky[^"]*)"/g)].map((m) => m[1]);
  assert.equal(skies.length, 2);
  assert.notEqual(skies[0], skies[1]);
  for (const id of skies) assert.ok(html.includes(`url(#${id})`));
});

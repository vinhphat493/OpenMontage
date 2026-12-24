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

test("eyes are shut while the head has turned and the body has not", async () => {
  const html = (head) => render(`<Actor who={girl} x={0} view="side" headView="${head}" face={{ mood: "normal", blink: false }} t={0} />`,
    `import { Actor } from "./Actor"; import { girl } from "./cast/girl";`);
  const iris = 'fill="#fff"';
  assert.ok((await html("side")).includes(iris));
  assert.ok(!(await html("front")).includes(iris));
});

test("someone standing still keeps moving a little", async () => {
  const at = (t) => render(`<Actor who={girl} x={0} view="front" face={{ mood: "normal", blink: false }} t={${t}} />`,
    `import { Actor } from "./Actor"; import { girl } from "./cast/girl";`);
  // The torso follows the hips, so its transform shows breathing and sway.
  const poses = await Promise.all(Array.from({ length: 24 }, (_, i) => at(i * 0.13).then((h) => h.match(/translate\(0 [^)]+\) rotate\([^)]+\)/)[0])));
  for (let i = 1; i < poses.length; i++) {
    const y = (p) => Number(p.match(/translate\(0 ([-\d.e]+)\)/)[1]);
    if (i > 1) assert.ok(y(poses[i]) !== y(poses[i - 1]), `frozen at ${i}: ${poses[i]}`);
  }
});

test("seven moods look like seven moods, and any of them can shut the eyes", async () => {
  const html = await render(
    `{MOODS.map((mood) => [{}, { blink: true }, { mouth: "closed" }].map((extra, i) => (
      <g key={mood + i} id={mood + i}><Eyes at={EYES} rx={22} ry={25} face={{ mood, ...extra }} /><Brows at={EYES} half={29} w={5} mood={mood} /><Mouth x={0} y={90} face={{ mood, ...extra }} /></g>)))}`,
    `import { MOODS, Eyes, Brows, Mouth } from "./face"; const EYES = [{ x: -44, y: 0, inner: 1 }, { x: 46, y: 0, inner: -1 }];`);
  const part = (i) => [...html.matchAll(new RegExp(`<g id="(\\w+)${i}">(.*?)(?=<g id=|</svg>)`, "g"))].map((m) => [m[1], m[2]]);
  assert.deepEqual(part(0).map(([mood]) => mood).sort(), ["angry", "happy", "normal", "sad", "scared", "surprised", "worried"]);
  assert.equal(new Set(part(0).map(([, svg]) => svg)).size, 7);
  for (const [mood, svg] of part(1)) assert.ok(!svg.includes('fill="#fff"'), `${mood} with shut eyes`);
  for (const [mood, svg] of part(2)) assert.ok(!svg.includes("#8c2f2b"), `${mood} between words`);
});

test("turning round on a seat does not push the hips into it", async () => {
  const hips = async (dip, sit) => Number((await render(`<Actor who={girl} x={0} view="side" pose={${sit} ? sitPose(girl.body, girl.rest.side, "side") : undefined} dip={${dip}} face={{ mood: "normal" }} t={0} />`,
    `import { Actor } from "./Actor"; import { girl } from "./cast/girl"; import { sitPose } from "./skeleton";`)).match(/translate\(0 ([-\d.e]+)\) rotate/)[1]);
  assert.equal(await hips(14, true), await hips(0, true));
  assert.ok(await hips(14, false) > await hips(0, false));
});

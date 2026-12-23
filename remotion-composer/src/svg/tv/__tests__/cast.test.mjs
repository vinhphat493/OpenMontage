import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "./render.mjs";

const CAST = ["guard", "girl", "mom", "youth", "pupil", "granny"];
const IMPORTS = `import { Actor } from "./Actor"; import { MOODS } from "./face"; import { sitPose, settle, solve } from "./skeleton"; import { walkAt, walkPose } from "./motion";
  ${CAST.map((n) => `import { ${n} } from "./cast/${n}";`).join(" ")} const CAST = { ${CAST.join(", ")} };
  const Json = ({ of }) => <text>{JSON.stringify(of)}</text>;`;
const measure = async (expr) => JSON.parse((await render(`<Json of={${expr}} />`, IMPORTS)).match(/<text>(.*)<\/text>/)[1].replaceAll("&quot;", '"'));

test("everyone can stand and sit, both ways round, in every mood", async () => {
  const html = await render(
    `{Object.values(CAST).flatMap((who, i) => ["front", "side"].flatMap((view) => MOODS.flatMap((mood) => [undefined, sitPose(who.body, who.rest[view], view)].map((pose, k) => (
      <g key={i + view + mood + k} className="pose"><Actor who={who} x={0} view={view} pose={pose} face={{ mood }} t={0.4} /></g>)))))}`, IMPORTS);
  assert.equal(html.split('class="pose"').length - 1, 6 * 2 * 7 * 2);
  assert.ok(!/NaN|undefined|Infinity/.test(html));
});

test("nobody blinks in step with anybody else", async () => {
  const seeds = await measure("Object.values(CAST).map((who) => who.seed)");
  assert.equal(new Set(seeds).size, CAST.length);
});

test("resting hands are within reach, so no arm is stretched stiff", async () => {
  const gaps = await measure(`Object.entries(CAST).flatMap(([name, who]) => ["front", "side"].flatMap((view) => {
    const j = solve(who.body, who.rest[view], view);
    return [[j.armL, who.rest[view].handL], [j.armR, who.rest[view].handR]].map(([arm, hand]) => [name + " " + view, Math.hypot(arm.end.x - hand.x, arm.end.y - hand.y)]);
  }))`);
  assert.equal(gaps.length, 24);
  for (const [name, gap] of gaps) assert.ok(gap < 0.5, `${name}: hand ends ${gap} away`);
});

test("strides longer than the legs still leave a foot on the ground and no leg stretched", async () => {
  const steps = await measure(`Object.entries(CAST).flatMap(([name, who]) => Array.from({ length: 40 }, (_, i) => {
    const w = walkAt(i / 20, { from: 0, to: 700, start: 0, end: 2, stride: 200, scale: who.body.scale, flip: false });
    const { legL, legR } = solve(who.body, settle(who.body, walkPose(who.rest.side, w, 0.4), "side"), "side");
    const long = (l) => Math.hypot(l.root.x - l.end.x, l.root.y - l.end.y) - who.body.thigh - who.body.shin;
    return [name, Math.max(legL.end.y, legR.end.y) - who.rest.side.footL.y, Math.max(long(legL), long(legR))];
  }))`);
  for (const [name, lift, stretch] of steps) {
    assert.ok(Math.abs(lift) < 0.5, `${name}: lowest foot is ${lift} off the ground`);
    assert.ok(stretch < 0.01, `${name}: leg ${stretch} too long`);
  }
});

test("a real person is one flat shape: no face, whatever they do", async () => {
  const people = await render(
    `{["man", "woman", "child"].flatMap((who) => ["front", "side"].flatMap((view) => [false, true].map((sit) => (
      <Silhouette key={who + view + sit} who={who} x={0} view={view} sit={sit} headView="front" t={0.4} />))))}`,
    `import { Silhouette } from "./cast/Silhouette";`);
  assert.ok(!/NaN|undefined/.test(people));
  const fills = new Set([...people.matchAll(/fill="([^"]+)"/g)].map((m) => m[1]));
  fills.delete("none");
  fills.delete("#6b5a4c"); // shadow on the ground
  assert.equal(fills.size, 1, [...fills].join(" "));
  const lines = new Set([...people.matchAll(/stroke="([^"]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...lines], [...fills], "no line may show inside the shape");
  // Eyes, cheeks and pupils are circles and ellipses; the only ellipse left is the shadow.
  assert.ok(!people.includes("<circle"));
  assert.equal(people.split("<ellipse").length - 1, 12);
});

test("the illustration label sits inside the safe box, clear of the captions", async () => {
  const html = await render("<IllustrationTag />", `import { IllustrationTag } from "./cast/Silhouette";`);
  assert.ok(html.includes("minh hoạ"));
  const [, x, y, w, h] = html.match(/<rect x="(\d+)" y="(\d+)" width="([\d.]+)" height="(\d+)"/).map(Number);
  assert.ok(x >= 60 && x + w <= 920 && y >= 220 && y + h <= 1335);
});

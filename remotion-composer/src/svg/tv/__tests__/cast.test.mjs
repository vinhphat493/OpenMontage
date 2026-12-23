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

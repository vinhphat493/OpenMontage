import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "./render.mjs";

const CAST = ["guard", "girl", "mom", "youth", "pupil", "granny"];
const EVERYONE = CAST.length + 3; // the silhouettes: man, woman, child
const IMPORTS = `import { Actor } from "./Actor"; import { MOODS } from "./face"; import { sitPose, settle, solve } from "./skeleton"; import { walkAt, walkPose } from "./motion";
  ${CAST.map((n) => `import { ${n} } from "./cast/${n}";`).join(" ")} const CAST = { ${CAST.join(", ")} };
  import { PEOPLE, Silhouette } from "./cast/Silhouette"; import { SOFA } from "./sets/LivingRoom"; const EVERYONE = { ...CAST, ...PEOPLE };
  const Json = ({ of }) => <text>{JSON.stringify(of)}</text>;`;
const measure = async (expr) => JSON.parse((await render(`<Json of={${expr}} />`, IMPORTS)).match(/<text>(.*)<\/text>/)[1].replaceAll("&quot;", '"'));

test("everyone can stand and sit, both ways round, in every mood", async () => {
  const html = await render(
    `{Object.values(CAST).flatMap((who, i) => ["front", "side"].flatMap((view) => MOODS.flatMap((mood) => [undefined, sitPose(who.body, who.rest[view], view)].map((pose, k) => (
      <g key={i + view + mood + k} className="pose"><Actor who={who} x={0} view={view} pose={pose} face={{ mood }} t={0.4} /></g>)))))}`, IMPORTS);
  assert.equal(html.split('class="pose"').length - 1, CAST.length * 2 * 7 * 2);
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
  assert.equal(gaps.length, CAST.length * 2 * 2);
  for (const [name, gap] of gaps) assert.ok(gap < 0.5, `${name}: hand ends ${gap} away`);
});

test("whatever stride is asked for, planted feet stay put and the hips stay up", async () => {
  const steps = await measure(`Object.entries(EVERYONE).flatMap(([name, who]) => [[96, 140], [96, 480], [200, 700]].flatMap(([stride, to]) => Array.from({ length: 40 }, (_, i) => {
    const w = walkAt(i / 20, { from: 0, to, start: 0, end: 2, stride, body: who.body, flip: false });
    const pose = settle(who.body, walkPose(who.rest.side, w, 0.4), "side"), { legL, legR } = solve(who.body, pose, "side");
    const off = (l, foot) => Math.hypot(l.end.x - foot.x, l.end.y - foot.y);
    return [name + " " + stride + "/" + to, Math.max(legL.end.y, legR.end.y) - who.rest.side.footL.y, Math.max(off(legL, pose.footL), off(legR, pose.footR)), 1 + pose.y / who.body.hipY];
  })))`);
  assert.equal(steps.length, EVERYONE * 3 * 40);
  for (const [name, lift, slide, height] of steps) {
    assert.ok(Math.abs(lift) < 0.5, `${name}: lowest foot is ${lift} off the ground`);
    assert.ok(slide < 0.6, `${name}: foot is ${slide} from where it was put`);
    assert.ok(height > 0.7, `${name}: hips down to ${height}`);
  }
});

test("everyone fits the sofa, people in true stories too", async () => {
  const hips = await measure(`Object.entries(EVERYONE).flatMap(([name, who]) => ["front", "side"].map((view) =>
    [name + " " + view, -solve(who.body, sitPose(who.body, who.rest[view], view, SOFA.seat / who.body.scale), view).legR.root.y * who.body.scale - SOFA.seat]))`);
  assert.equal(hips.length, EVERYONE * 2);
  for (const [name, gap] of hips) assert.ok(Math.abs(gap) < 0.01, `${name}: ${gap} above the seat`);
});

test("a real person is one flat shape: no face, whatever they do", async () => {
  const people = await render(
    `{["man", "woman", "child"].flatMap((who) => ["front", "side"].flatMap((view) => [false, true].map((sit) => (
      <Silhouette key={who + view + sit} who={who} x={0} view={view} headView="front" t={0.4}
        pose={sit ? sitPose(PEOPLE[who].body, PEOPLE[who].rest[view], view) : undefined} />))))}`, IMPORTS);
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
  for (const [tag, says] of [["<IllustrationTag />", "minh hoạ"], [`<IllustrationTag text="illustration" />`, "illustration"]]) {
    const html = await render(tag, `import { IllustrationTag } from "./cast/Silhouette";`);
    assert.ok(html.includes(says));
    const [, x, y, w, h] = html.match(/<rect x="(\d+)" y="(\d+)" width="([\d.]+)" height="(\d+)"/).map(Number);
    assert.ok(x >= 60 && x + w <= 920 && y >= 220 && y + h <= 1335);
  }
});

test("what a silhouette holds keeps its own outline", async () => {
  const lantern = "<Lantern swing={0} lit={false} />";
  const inks = (html) => [...html.matchAll(/stroke="([^"]+)"/g)].map((m) => m[1]);
  const own = inks(await render(lantern, `import { Lantern } from "./cast/guard";`));
  const held = inks(await render(`<Silhouette who="man" x={0} view="front" t={0} hold={${lantern}} />`, `${IMPORTS} import { Lantern } from "./cast/guard";`));
  assert.ok(own.length > 0);
  assert.equal(held.filter((ink) => ink === own[0]).length, own.length);
});

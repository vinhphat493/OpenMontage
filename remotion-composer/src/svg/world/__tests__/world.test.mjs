import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { render } from "../../tv/__tests__/render.mjs";

const worldDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Draws every item of a group twice and checks each one on its own. */
async function drawAll(items, imports) {
  const jsx = `{(${items}).map(([name, node]) => <g key={name} data-item={name}>{node}</g>)}`;
  const html = await render(jsx, imports);
  assert.equal(await render(jsx, imports), html, "drawing the same thing twice must give the same picture");
  const parts = html.split('data-item="').slice(1);
  assert.match(html, /<path|<polygon/);
  for (const part of parts) {
    const name = part.slice(0, part.indexOf('"'));
    assert.ok(!/NaN|undefined|Infinity/.test(part), `${name}: broken number`);
    assert.match(part, /<(path|polygon|rect|circle) /, `${name}: nothing drawn`);
  }
  return parts.length;
}

test("every person draws with every expression", async () => {
  const exprs = ["happy", "smile", "calm", "worried", "surprised", "determined", "sad", "scared", "talk"];
  const n = await drawAll(
    `Object.keys(PEOPLE).flatMap((k) => ${JSON.stringify(exprs)}.map((e) => [k + "/" + e, <Person {...PEOPLE[k]} x={300} y={900} expr={e} />]))`,
    `import { Person } from "../world/person/Person"; import { PEOPLE } from "../world/person/presets";`);
  assert.ok(n >= 17 * exprs.length);
});

test("every animal draws", async () => {
  await drawAll(`Object.keys(ANIMALS).map((k) => [k, <Animal {...ANIMALS[k]} x={300} y={900} />])`,
    `import { Animal, ANIMALS } from "../world/animal/Animal";`);
});

test("every aircraft, ship, rocket and spacecraft draws", async () => {
  await drawAll(
    `[
      ...Object.keys(AIRCRAFT).map((k) => [k, buildAircraft(AIRCRAFT[k])]),
      ...Object.keys(SHIPS).map((k) => [k, clipAbove(buildShip(SHIPS[k]), 0)]),
      ...Object.keys(ROCKETS).map((k) => [k, buildRocket(ROCKETS[k])]),
      ...Object.keys(SPACECRAFT).map((k) => [k, SPACECRAFT[k]()]),
    ].map(([k, faces]) => [k, <Mesh faces={faces} x={540} y={900} scale={10} yaw={-30} />])`,
    `import { Mesh } from "../world/vehicle/mesh3d"; import { clipAbove } from "../world/vehicle/prim3d";
     import { AIRCRAFT, buildAircraft } from "../world/vehicle/aircraft"; import { SHIPS, buildShip } from "../world/vehicle/ship";
     import { ROCKETS, SPACECRAFT, buildRocket } from "../world/vehicle/space";`);
});

// The least each component needs. A new export without a line here fails the test.
const PROPS = {
  Backdrop: {
    Cloud: "x={200} y={200}", Sky: "stars", Hills: 'y={900} color="#88aa66"', Tree: "x={200} y={900}", Ground: 'y={900} color="#ccbb88"',
    Water: "y={900}", Building: "x={400} y={900}", Rain: "t={1}", Snow: "t={1}", Lightning: "x={400} y={100}", Plume: "x={400} y={900}",
  },
  Machines: {
    ControlPanel: "x={400} y={900}", Telegraph: "x={400} y={900}", DivingBell: "x={400} y={900}", Chamber: "x={400} y={900}", Pivot: "x={400} y={900}",
    Parachute: "x={400} y={900}", Bomb: "x={400} y={900}", Marker: 'x={400} y={900} title="A" lines={["b"]}', DeckChair: "x={400} y={900}",
    Bolt: "x={400} y={900}", Sled: "x={400} y={900}", Truck: "x={400} y={900}",
  },
  Props: {
    Cylinder: "x={400} y={900} w={80} h={200}", Truss: "x={400} y={900} w={200} h={500}", Crate: "x={400} y={900} w={200} h={150}",
    Panel: 'x={400} y={900} w={300} h={120} text="Ấm"', Rock: "x={400} y={900}",
  },
  Structures: {
    SuspensionBridge: "x={540} y={900} w={900}", Dam: "x={540} y={900} w={900} h={400}", Volcano: "x={540} y={900} w={600} h={400}",
    Wave: "x={540} y={900} w={600} h={200}", Iceberg: "x={540} y={900}", CrossSection: 'x={540} y={900} w={900} h={900} kind="mine"',
  },
  Overlay: {
    DateCard: 'x={540} y={900} date="5/8/2010" place="Chile"', NumberCard: "x={540} y={900} value={33}", MemorialCard: 'x={540} y={900} lines={["a"]}',
    CompareCard: 'x={540} y={900} left={["a", "1"]} right={["b", "2"]}', Gauge: "x={540} y={900} value={0.5}", BarMeter: "x={540} y={900} value={0.5}",
    Stopwatch: "x={540} y={900} t={12}", Ruler: "x={540} y={900} len={400}", Counter: "x={540} y={900} value={17}", SwitchPanel: "x={540} y={900} n={8} on={7}",
    Hourglass: "x={540} y={900} progress={0.4}",
  },
};
const FILES = { Backdrop: "scene/Backdrop", Machines: "scene/Machines", Props: "scene/Props", Structures: "scene/Structures", Overlay: "ui/Overlay" };

for (const [file, parts] of Object.entries(PROPS)) {
  test(`every part of ${FILES[file]} draws`, async () => {
    const source = readFileSync(path.join(worldDir, `${FILES[file]}.tsx`), "utf8");
    assert.deepEqual([...source.matchAll(/^export const ([A-Z]\w*): React\.FC/gm)].map((m) => m[1]).sort(), Object.keys(parts).sort());
    await drawAll(`[${Object.entries(parts).map(([name, props]) => `["${name}", <M.${name} ${props} />]`).join(",")}]`, `import * as M from "../world/${FILES[file]}";`);
  });
}

test("a cut through the ground draws in every kind", async () => {
  await drawAll(`["soil", "mine", "cave", "crater-lake", "ship-upside-down"].map((k) => [k, <CrossSection x={540} y={900} w={900} h={900} kind={k} />])`,
    `import { CrossSection } from "../world/scene/Structures";`);
});

test("a map draws with a marker and a route", async () => {
  await drawAll(
    `["globe", "mercator", "flat", "natural"].map((k) => [k, <WorldMap kind={k} center={[-70, -27]} scale={420}
      markers={[{ at: [-70.5, -27.2], label: "San José" }]} routes={[{ from: [-70.65, -33.45], to: [-70.5, -27.2], progress: 0.5 }]} />])`,
    `import { WorldMap } from "../world/map/WorldMap";`);
});

test("nothing in the kit depends on the clock, luck or outside files", () => {
  const files = readdirSync(worldDir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && !f.parentPath.includes("__tests__")).map((f) => path.join(f.parentPath, f.name));
  assert.ok(files.length >= 14);
  for (const file of files) assert.doesNotMatch(readFileSync(file, "utf8"), /Math\.random|Date\.now|@keyframes|staticFile/, file);
});

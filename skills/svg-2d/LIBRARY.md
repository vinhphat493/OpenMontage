# SVG 2D Library (`@svg-kit/tv/*` + `@svg-kit/world/*`)

Everything already drawn for the `svg-2d` look. **Read this before drawing anything.** If it is here, use it; if something close is here, start from that. How to stage a scene is in [`SKILL.md`](SKILL.md).

- `tv`: characters who walk, turn, sit, act and speak, and full backgrounds that change with the light.
- `world`: people by job, animals, maps, vehicles in 3D, machines, landscapes, number cards.
- **People of one kit per scene.** Their eyes and level of detail do not match side by side. Objects, vehicles, maps and cards mix freely.
- Needs walking, sitting, turning or talking: `tv`. Needs a job (miner, pilot, diver, astronaut) or a crowd: `world`.

## `tv`: characters

| `tv/cast/<name>` | Who | In the hand |
|---|---|---|
| `guard` | old railway signalman, blue uniform | `Lantern` |
| `girl` | small girl, yellow raincoat | `Ticket` |
| `mom` | mother, low bun, coral top | |
| `youth` | young man, spiky hair, green hooded coat | |
| `pupil` | schoolboy, white shirt, red scarf, backpack | |
| `granny` | grandmother, grey bun, glasses, purple blouse | `Cane` |
| `Silhouette` with `who="man" \| "woman" \| "child"` | faceless people for true stories | |

## `tv`: sets

| `tv/sets/<Name>` | Light spots to pass as `glows` | Seats |
|---|---|---|
| `Station` | `STATION_GLOWS` | |
| `LivingRoom` | `LIVING_GLOWS` | `SOFA` (`x` ends, `y`, `seat`) |
| `Classroom` | `CLASS_GLOWS` | `CHAIR_SEAT`; draw `SchoolDesk` after the person behind it |
| `Street` | `STREET_GLOWS` | |
| `Countryside` | `COUNTRY_GLOWS` | |

## `world`

All take `x`, `y` in scene px. `y` is the ground line under people, animals, towers, buildings and machines, and the middle of cards, panels, gauges and meshes. Read the props type in the file for the rest.

| Import from `@svg-kit/world/` | What is in it | Main props |
|---|---|---|
| `person/Person` `Person` + `person/presets` `PEOPLE` | `base` `pilot` `copilot` `attendant` `miner` `rescuer` `scientist` `doctor1800` `astronaut` `sailor` `explorer` `diver` `soldier` `kidGirl` `kidBoy` `teen` `elderWoman` `telegraphist` | `<Person {...PEOPLE.miner} />`, `s`, `expr`, `look` -1..1, `armL`/`armR` `{a, e}` degrees, `holdL`/`holdR`, `mouthOpen` 0..1, `blink`. Front view only, no walking |
| `animal/Animal` `Animal` + `ANIMALS` | `togo` `balto` `sled-dog` `seabird` `fish` `sea-turtle` `cow` | `<Animal {...ANIMALS.cow} />`, `run` 0..1, `flip` |
| `map/WorldMap` `WorldMap` | globe or flat map with real coasts and borders; `mapPoint` gives the screen point of a place, `kmBetween` a distance | `kind` `globe` \| `mercator` \| `flat` \| `natural`, `center` `[lon, lat]`, `scale`, `highlight` (English country name), `markers`, `routes` (`progress`), `circles` (`km`) |
| `vehicle/mesh3d` `Mesh` | draws any 3D vehicle below | `faces`, `scale` (px per metre), `yaw`, `pitch`, `roll`, `camTilt`, `outline` |
| `vehicle/aircraft` `buildAircraft(AIRCRAFT[k])` | `a320` `b747` `b767` `b737` `bac111` `b52` `turboprop` | |
| `vehicle/ship` `buildShip(SHIPS[k])` | `titanic` `carpathia` `steamer` `tug` `support-vessel` `recovery-carrier` `endurance` `lifeboat` `collapsible` `fishing-skiff` `small-sail` | wrap in `clipAbove(faces, 0)` (`vehicle/prim3d`) to cut it at the water; `tilt` to make it sink |
| `vehicle/space` `buildRocket(ROCKETS[k])`, `SPACECRAFT[k]()` | rockets `saturn-v` `delta-ii`; craft `apollo-csm` `apollo-csm-lm` `apollo-lm` `apollo-cm` `mars-lander` `mars-aeroshell` `voyager` `orbiter` | |
| `scene/Backdrop` | `Sky` `Cloud` `Hills` `Ground` `Water` `Tree` `Building` `Plume` `Rain` `Snow` `Lightning` | `Sky`: `tod` `day` \| `dusk` \| `night` \| `storm` \| `smog` \| `polar`, `horizon`, `sun`, `drift`; `Water`, `Rain`, `Snow`, `Plume` take `t` |
| `scene/Structures` | `SuspensionBridge` `Dam` `Volcano` `Wave` `Iceberg` `CrossSection` | `CrossSection`: `kind` `soil` \| `mine` \| `cave` \| `crater-lake` \| `ship-upside-down`, `progress` |
| `scene/Machines` | `ControlPanel` `Telegraph` `DivingBell` `Chamber` `Pivot` `Parachute` `Bomb` `Marker` `DeckChair` `Bolt` `Sled` `Truck` | `Truck`: `kind` `fire` \| `ambulance` \| `pickup` |
| `scene/Props` | `Truss` (rig, mast, headframe) `Cylinder` `Crate` `Panel` (sign or screen) `Rock` | `Truss`: `wheel`, `spin` degrees |
| `ui/Overlay` | `DateCard` `NumberCard` `CompareCard` `MemorialCard` `Gauge` `BarMeter` `Stopwatch` `Ruler` `Counter` `SwitchPanel` `Hourglass` | most take `progress` or `value` |
| `style` | `PAL` colours, `INK`, `shade`, `mix` | |

- Compute the `faces` of a vehicle once, outside the scene function. Only the angles change per frame.
- `scenes/heroes.tsx` holds one opening frame per topic, for ideas on layout. Never use one as it is.
- `PEOPLE` exists twice: `world/person/presets` (jobs) and `tv/cast/Silhouette` (faceless). Import one per file.

## Approved scenes

Whole scenes (layout, acting, camera) from episodes the user approved, kept in `remotion-composer/src/svg/world/scenes/`. Reuse the idea with another layout or camera move, never a whole run of scenes from one episode.

| File | What it shows | Used in |
|---|---|---|

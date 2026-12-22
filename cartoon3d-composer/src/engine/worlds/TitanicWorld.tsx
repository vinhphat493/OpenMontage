import React, { useMemo } from "react";
import * as THREE from "three";
import type { WorldRenderProps } from "./RailwayWorld.tsx";

// Open-sea set for the Titanic story. `worldState.view` picks the staging; everything is
// a pure function of the frame so renders stay deterministic. 1 scene, many stagings.

type V3 = [number, number, number];

const Box: React.FC<{
  p?: V3;
  s: V3;
  c: string;
  r?: V3;
  glow?: boolean;
}> = ({ p = [0, 0, 0], s, c, r = [0, 0, 0], glow }) => (
  <mesh position={p} rotation={r}>
    <boxGeometry args={s} />
    {glow ? (
      <meshBasicMaterial color={c} fog={false} />
    ) : (
      <meshStandardMaterial color={c} roughness={0.8} />
    )}
  </mesh>
);

const Cyl: React.FC<{ p: V3; rad: number; h: number; c: string; r?: V3; seg?: number }> = ({
  p,
  rad,
  h,
  c,
  r = [0, 0, 0],
  seg = 14,
}) => (
  <mesh position={p} rotation={r}>
    <cylinderGeometry args={[rad, rad, h, seg]} />
    <meshStandardMaterial color={c} roughness={0.75} />
  </mesh>
);

function useCanvasTexture(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void
): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext("2d")!);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

const SKIES: Record<string, [string, string]> = {
  storm_night: ["#050b1a", "#27436b"],
  golden_relief: ["#31406b", "#f6a45c"],
  day_bright: ["#2f7fd6", "#d7efff"],
};

const Sky: React.FC<{ preset: string }> = ({ preset }) => {
  const [top, bottom] = SKIES[preset] ?? SKIES.storm_night;
  const tex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const g = canvas.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 512);
    // film grain: keeps the big gradient from banding in H.264 (seeded, deterministic)
    const img = g.getImageData(0, 0, 1024, 512);
    let seed = 1;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const n = (seed % 9) - 4;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(canvas);
    t.magFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [top, bottom]);
  return (
    <group>
      <mesh>
        <sphereGeometry args={[88, 24, 16]} />
        <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} />
      </mesh>
      {preset === "storm_night" &&
        Array.from({ length: 140 }, (_, i) => {
          const a = i * 2.399963;
          const y = 4 + ((i * 37) % 53);
          const rad = Math.sqrt(Math.max(0, 80 * 80 - y * y));
          return (
            <mesh key={i} position={[Math.cos(a) * rad, y, Math.sin(a) * rad]}>
              <sphereGeometry args={[0.08 + (i % 3) * 0.04, 5, 5]} />
              <meshBasicMaterial color="#e2e8f0" fog={false} />
            </mesh>
          );
        })}
    </group>
  );
};

const Sea: React.FC<{ t: number; color: string }> = ({ t, color }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(170, 170, 90, 90), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(
      i,
      Math.sin(x * 0.7 + t * 1.3) * 0.1 +
        Math.cos(y * 0.9 + t) * 0.09 +
        Math.sin((x + y) * 2.3 - t * 2.1) * 0.06
    );
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <group>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.35} flatShading />
      </mesh>
      {Array.from({ length: 700 }, (_, i) => {
        const x = ((i * 7.31) % 60) - 30 + Math.sin(t * 0.6 + i) * 0.25;
        const z = ((i * 11.77) % 66) - 36;
        return (
          <Box key={i} p={[x, 0.2, z]} s={[0.25 + (i % 4) * 0.17, 0.015, 0.035]} c="#5f86b5" glow />
        );
      })}
    </group>
  );
};

function hullShape(half: number, beam: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-half, -beam * 0.7);
  s.lineTo(half * 0.6, -beam);
  s.quadraticCurveTo(half * 0.9, -beam * 0.6, half, 0);
  s.quadraticCurveTo(half * 0.9, beam * 0.6, half * 0.6, beam);
  s.lineTo(-half, beam * 0.7);
  s.quadraticCurveTo(-half - 0.9, 0, -half, -beam * 0.7);
  return s;
}

const Slab: React.FC<{ shape: THREE.Shape; y: number; h: number; c: string }> = ({
  shape,
  y,
  h,
  c,
}) => (
  <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <extrudeGeometry args={[shape, { depth: h, bevelEnabled: false, curveSegments: 10 }]} />
    <meshStandardMaterial color={c} roughness={0.7} />
  </mesh>
);

/** Ocean liner, bow toward +X, waterline at y=0, about 16 units long. */
const Liner: React.FC<{ funnels?: number; nameplate?: string }> = ({
  funnels = 4,
  nameplate,
}) => {
  const hull = useMemo(() => hullShape(8, 1.25), []);
  const name = useCanvasTexture(512, 96, (g) => {
    g.fillStyle = "#f8fafc";
    g.font = "bold 74px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(nameplate ?? "", 256, 50);
  });
  return (
    <group>
      <Slab shape={hull} y={-0.6} h={0.85} c="#7f1d1d" />
      <Slab shape={hull} y={0.25} h={1.35} c="#111318" />
      <Slab shape={hull} y={1.6} h={0.14} c="#e7e5e4" />
      <Box p={[-0.8, 2.05, 0]} s={[10.4, 0.62, 1.7]} c="#f1f5f9" />
      <Box p={[-1.0, 2.6, 0]} s={[8.6, 0.48, 1.35]} c="#e2e8f0" />
      {Array.from({ length: funnels }, (_, i) => {
        const x = funnels === 1 ? -0.5 : 2.6 - i * 2.15;
        return (
          <group key={i} position={[x, 3.6, 0]} rotation={[0, 0, 0.12]}>
            <Cyl p={[0, 0, 0]} rad={0.45} h={1.7} c="#d9a441" />
            <Cyl p={[0, 0.98, 0]} rad={0.47} h={0.3} c="#111318" />
          </group>
        );
      })}
      {[6.1, -6.4].map((x) => (
        <Cyl key={x} p={[x, 3.9, 0]} rad={0.06} h={4.6} c="#8b5e34" r={[0, 0, 0.08]} />
      ))}
      {[1, -1].map((side) => (
        <group key={side}>
          {Array.from({ length: 30 }, (_, i) => (
            <Box
              key={i}
              p={[-6.6 + i * 0.37, 1.15, side * (1.27 - Math.max(0, i - 24) * 0.0)]}
              s={[0.12, 0.13, 0.04]}
              c="#ffd978"
              glow
            />
          ))}
          {Array.from({ length: 28 }, (_, i) => (
            <Box key={i} p={[-5.6 + i * 0.36, 2.08, side * 0.87]} s={[0.17, 0.2, 0.03]} c="#ffe9b0" glow />
          ))}
        </group>
      ))}
      {nameplate && (
        <mesh position={[5.0, 0.68, 1.34]}>
          <planeGeometry args={[2.6, 0.5]} />
          <meshBasicMaterial map={name} transparent />
        </mesh>
      )}
    </group>
  );
};

const Iceberg: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (
  <group position={p} scale={k}>
    {(
      [
        [0, 1.4, 0, 2.2, 3.8],
        [1.3, 0.7, 0.4, 1.4, 2.4],
        [-1.4, 0.5, -0.3, 1.5, 1.9],
      ] as const
    ).map(([x, y, z, rad, h], i) => (
      <mesh key={i} position={[x, y, z]} rotation={[0, i * 0.9, 0]}>
        <coneGeometry args={[rad, h, 6]} />
        <meshStandardMaterial color="#dbeafe" emissive="#3b82f6" emissiveIntensity={0.18} flatShading />
      </mesh>
    ))}
  </group>
);

const Lifeboat: React.FC<{ p: V3; k?: number; ry?: number; passengers?: number }> = ({
  p,
  k = 1,
  ry = 0,
  passengers = 0,
}) => (
  <group position={p} scale={k} rotation={[0, ry, 0]}>
    <mesh scale={[1.15, 0.42, 0.5]}>
      <sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <meshStandardMaterial color="#f5f0e6" side={THREE.DoubleSide} />
    </mesh>
    <Box p={[0, 0.02, 0]} s={[2.3, 0.08, 1.02]} c="#8b5e34" />
    {Array.from({ length: passengers }, (_, i) => (
      <group key={i} position={[-0.7 + i * 0.35, 0.22, i % 2 ? 0.16 : -0.16]}>
        <Cyl p={[0, 0, 0]} rad={0.13} h={0.34} c={["#334155", "#7c2d12", "#1e3a8a"][i % 3]} />
        <mesh position={[0, 0.27, 0]}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial color="#fcd5b5" />
        </mesh>
      </group>
    ))}
  </group>
);

/** Flat side cut of the forward hull; water climbs bulkhead by bulkhead. */
const Cutaway: React.FC<{ prog: number }> = ({ prog }) => (
  <group position={[0, 3.2, 0]}>
    <Box p={[0, 0, -0.5]} s={[7.4, 3.6, 0.2]} c="#1f2937" />
    <Box p={[0, -1.85, 0]} s={[7.6, 0.18, 1]} c="#b91c1c" />
    <Box p={[0, 1.85, 0]} s={[7.6, 0.14, 1]} c="#e7e5e4" />
    <Box p={[-3.75, 0, 0]} s={[0.14, 3.7, 1]} c="#94a3b8" />
    <Box p={[3.75, 0, 0]} s={[0.14, 3.7, 1]} c="#94a3b8" />
    {Array.from({ length: 76 }, (_, i) => (
      <Box key={`r${i}`} p={[-3.7 + (i % 38) * 0.2, i < 38 ? -1.85 : 1.85, 0.52]} s={[0.06, 0.06, 0.03]} c="#fde68a" glow />
    ))}
    {Array.from({ length: 12 }, (_, i) => (
      <group key={`b${i}`} position={[-3.1 + (i % 6) * 1.24, -1.35 + Math.floor(i / 6) * 0.62, -0.2]}>
        <Cyl p={[0, 0, 0]} rad={0.27} h={0.45} c="#6b7280" r={[Math.PI / 2, 0, 0]} />
      </group>
    ))}
    {Array.from({ length: 6 }, (_, i) => {
      // compartment 0 is the bow (right side) and floods first
      const x = 3.1 - i * 1.24;
      const level = Math.max(0, Math.min(1, prog * 2.1 - i * 0.28)) * (i < 5 ? 1 : 0.4);
      const h = 3.5 * level;
      return (
        <group key={i}>
          {h > 0.02 && (
            <mesh position={[x, -1.75 + h / 2, 0]}>
              <boxGeometry args={[1.18, h, 0.5]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.78} fog={false} />
            </mesh>
          )}
          <Box p={[x - 0.62, -0.35, 0.15]} s={[0.09, 2.85, 0.7]} c="#cbd5e1" />
        </group>
      );
    })}
  </group>
);

const MapBoard: React.FC<{ prog: number }> = ({ prog }) => {
  const tex = useCanvasTexture(900, 1200, (g) => {
    g.fillStyle = "#123a5c";
    g.fillRect(0, 0, 900, 1200);
    g.fillStyle = "#c8b98a";
    const land = (pts: number[][]) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    };
    g.strokeStyle = "#2b5c85";
    g.lineWidth = 3;
    for (let x = 0; x <= 900; x += 90) g.strokeRect(x, -5, 0, 1210);
    for (let y = 0; y <= 1200; y += 90) g.strokeRect(-5, y, 910, 0);
    for (let i = 0; i < 90; i++) {
      g.beginPath();
      g.arc((i * 137) % 900, (i * 211) % 1200, 14, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    }
    g.fillStyle = "#c8b98a";
    land([[0, 0], [260, 0], [200, 210], [290, 330], [215, 470], [130, 640], [0, 760]]);
    land([[900, 120], [700, 160], [760, 300], [665, 390], [730, 520], [900, 560]]);
    g.textAlign = "center";
    g.fillStyle = "#1f2937";
    g.font = "bold 44px 'Segoe UI', sans-serif";
    g.fillText("New York", 150, 560);
    g.fillText("Anh", 800, 250);
    g.fillStyle = "#e2e8f0";
    g.font = "bold 52px 'Segoe UI', sans-serif";
    g.fillText("Bắc Đại Tây Dương", 450, 760);
  });
  const route = (u: number): V3 => {
    const x = 1.95 - 3.45 * u;
    const y = 1.5 - 0.95 * u - Math.sin(u * Math.PI) * 0.45;
    return [x, y, 0.08];
  };
  return (
    <group position={[0, 3.2, 0]}>
      <mesh>
        <planeGeometry args={[5.4, 7.2]} />
        <meshBasicMaterial map={tex} fog={false} />
      </mesh>
      {Array.from({ length: 26 }, (_, i) => i / 25)
        .filter((u) => u <= Math.min(0.62, prog))
        .map((u) => (
          <mesh key={u} position={route(u)}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color="#fde047" fog={false} />
          </mesh>
        ))}
      {prog > 0.55 && (
        <group position={route(0.64)}>
          <Box s={[0.5, 0.1, 0.05]} c="#ef4444" r={[0, 0, 0.78]} glow />
          <Box s={[0.5, 0.1, 0.05]} c="#ef4444" r={[0, 0, -0.78]} glow />
        </group>
      )}
    </group>
  );
};

export const TitanicWorld: React.FC<WorldRenderProps> = ({
  shot,
  shotLocalFrame,
  shotDurationFrames,
  globalFrame,
  fps,
}) => {
  const view = String((shot.worldState as Record<string, unknown>).view ?? "sail");
  const u = Math.min(1, Math.max(0, shotLocalFrame / Math.max(1, shotDurationFrames - 1)));
  const t = globalFrame / Math.max(1, fps);
  const bob = Math.sin(t * 1.1) * 0.06;
  const night = shot.lightingPreset === "storm_night";
  const sea = night ? "#0b2038" : shot.lightingPreset === "day_bright" ? "#1d6fa5" : "#3b4a72";

  if (view === "cutaway" || view === "map") {
    return (
      <group>
        <Sky preset={shot.lightingPreset} />
        {view === "cutaway" ? <Cutaway prog={u} /> : <MapBoard prog={u * 1.25} />}
      </group>
    );
  }

  return (
    <group>
      <Sky preset={shot.lightingPreset} />
      <Sea t={t} color={sea} />

      {(view === "sail" || view === "bow" || view === "fade") && (
        <group position={[view === "bow" ? 0 : -1 + u * 2, bob, 0]}>
          <Liner nameplate="TITANIC" />
        </group>
      )}

      {view === "dock" && (
        <>
          <Box p={[-4, 0.35, 6.4]} s={[26, 0.7, 3.4]} c="#8b7355" />
          {Array.from({ length: 12 }, (_, i) => (
            <Cyl key={i} p={[-15 + i * 2, 0.55, 4.9]} rad={0.16} h={1.1} c="#4b3621" />
          ))}
          <group position={[-1.5 + u * 4.5, bob, -u * 1.5]}>
            <Liner nameplate="TITANIC" />
          </group>
        </>
      )}

      {view === "lookout" && (
        <>
          <Cyl p={[0, 3, -0.35]} rad={0.16} h={7} c="#8b5e34" />
          <Cyl p={[0, 4.55, 0]} rad={0.95} h={0.14} c="#5b3b20" />
          <mesh position={[0, 5.0, 0]}>
            <cylinderGeometry args={[0.98, 0.9, 0.9, 20, 1, true]} />
            <meshStandardMaterial color="#8b5e34" side={THREE.DoubleSide} />
          </mesh>
          <Iceberg p={[5 - u * 1.2, 0, -16]} k={1.3} />
        </>
      )}

      {view === "collision" && (
        <>
          <group position={[-3.2 + Math.min(1, u * 1.8) * 1.4, bob, 0]}>
            <Liner nameplate="TITANIC" />
          </group>
          <Iceberg p={[8.6, 0, 0.9]} k={1.25} />
          {u > 0.55 &&
            Array.from({ length: 14 }, (_, i) => {
              const a = Math.min(1, (u - 0.55) * 2.6);
              return (
                <Box
                  key={i}
                  p={[6.9 - (i % 5) * 0.3 * a, 0.4 + a * (0.3 + (i % 4) * 0.45) - a * a * 0.5, 1.2 + (i % 3) * 0.35]}
                  s={[0.16, 0.16, 0.16]}
                  c="#f1f5f9"
                  r={[i, i * 2, 0]}
                />
              );
            })}
        </>
      )}

      {view === "lifeboats" && (
        <>
          <Box p={[0, 1.6, -1.6]} s={[12, 3.6, 1.2]} c="#111318" />
          <Box p={[0, 3.75, -1.6]} s={[12, 0.7, 1.2]} c="#f1f5f9" />
          {Array.from({ length: 24 }, (_, i) => (
            <Box key={i} p={[-5.6 + i * 0.49, 2.55, -0.98]} s={[0.18, 0.2, 0.03]} c="#ffd978" glow />
          ))}
          {[-2.1, 2.1].map((x, i) => {
            const y = 3.5 - Math.min(1, u * 1.15 + i * 0.12) * 2.7;
            return (
              <group key={x}>
                {[-1, 1].map((e) => (
                  <group key={e}>
                    <Box p={[x + e, 4.55, -0.55]} s={[0.1, 0.1, 1.5]} c="#cbd5e1" />
                    <Cyl p={[x + e, (4.5 + y) / 2, 0.15]} rad={0.022} h={Math.max(0.1, 4.5 - y)} c="#d6d3d1" />
                  </group>
                ))}
                <Lifeboat p={[x, y, 0.15]} passengers={5} />
              </group>
            );
          })}
        </>
      )}

      {view === "sinking" && (
        <>
          <group
            position={[1.5, -0.3 - u * 3.6, 0]}
            rotation={[0, 0, -(0.2 + u * 0.55)]}
          >
            <Liner />
          </group>
          <Lifeboat p={[-7, 0.25 + bob, 5]} passengers={5} />
          <Lifeboat p={[6.5, 0.25 - bob, 6.5]} passengers={4} ry={0.5} />
        </>
      )}

      {view === "debris" && (
        <>
          {Array.from({ length: 58 }, (_, i) => {
            const x = ((i * 3.7) % 13) - 6.5 + u * 0.6;
            const z = ((i * 5.3) % 14) - 8;
            const y = 0.16 + Math.sin(t * 1.3 + i) * 0.07;
            const kind = i % 3;
            return (
              <Box
                key={i}
                p={[x, y, z]}
                s={kind === 0 ? [1.3, 0.09, 0.22] : kind === 1 ? [0.55, 0.3, 0.45] : [0.35, 0.12, 0.6]}
                c={["#8b5e34", "#a87b4f", "#6b4423"][kind]}
                r={[Math.sin(t + i) * 0.1, i * 1.7, Math.cos(t * 0.8 + i) * 0.1]}
              />
            );
          })}
          <mesh position={[0.4, 0.22 + bob, 2]} rotation={[-Math.PI / 2 + bob, 0, 0]}>
            <torusGeometry args={[0.55, 0.15, 10, 24]} />
            <meshStandardMaterial color="#f8fafc" emissive="#f8fafc" emissiveIntensity={0.25} />
          </mesh>
        </>
      )}

      {view === "rescue" && (
        <>
          <group position={[-9 + u * 4, bob, -9]} scale={0.8}>
            <Liner funnels={1} nameplate="CARPATHIA" />
          </group>
          <Lifeboat p={[-1.8, 0.3 + bob, 3]} passengers={5} ry={0.3} />
          <Lifeboat p={[2.6, 0.3 - bob, 0.5]} passengers={4} ry={-0.4} />
        </>
      )}
    </group>
  );
};

// Character space: origin between the feet on the floor, y down. L/R are screen sides
// from the front; from the side (facing right) L is the far limb and R the near one.
export type Pt = { x: number; y: number };
export type View = "front" | "side";
export type Body = {
  hipX: number; hipY: number; shoulderX: number; shoulderY: number; neckY: number;
  upperArm: number; foreArm: number; thigh: number; shin: number; scale: number;
};
/** y moves the hips and everything above them, lean and head are degrees, feet are ankles. */
export type Pose = { y: number; lean: number; head: number; handL: Pt; handR: Pt; footL: Pt; footR: Pt };
export type Limb = { root: Pt; joint: Pt; end: Pt };
export type Joints = { armL: Limb; armR: Limb; legL: Limb; legR: Limb };

const SLACK = 0.5; // keeps a stretched limb from locking into a zero-width triangle
const SIDE_SHOULDER = 0.12;
const SIDE_HIP = 0.2;

export function limb(root: Pt, target: Pt, l1: number, l2: number, bend: 1 | -1): Limb {
  const dx = target.x - root.x, dy = target.y - root.y;
  const dist = Math.hypot(dx, dy);
  const angle = dist < 1e-9 ? Math.PI / 2 : Math.atan2(dy, dx);
  const reach = Math.min(l1 + l2 - SLACK, Math.max(Math.abs(l1 - l2) + SLACK, dist));
  const cos = (l1 * l1 + reach * reach - l2 * l2) / (2 * l1 * reach);
  const a = angle + bend * Math.acos(Math.min(1, Math.max(-1, cos)));
  return {
    root,
    joint: { x: root.x + Math.cos(a) * l1, y: root.y + Math.sin(a) * l1 },
    end: { x: root.x + Math.cos(angle) * reach, y: root.y + Math.sin(angle) * reach },
  };
}

const hips = (body: Body, y: number, view: View): [Pt, Pt] => {
  const x = body.hipX * (view === "side" ? SIDE_HIP : 1);
  return [{ x: -x, y: body.hipY + y }, { x, y: body.hipY + y }];
};

export function solve(body: Body, pose: Pose, view: View): Joints {
  const lean = (pose.lean * Math.PI) / 180;
  const shoulder = (side: 1 | -1): Pt => {
    const x = side * body.shoulderX * (view === "side" ? SIDE_SHOULDER : 1), y = body.shoulderY - body.hipY;
    return {
      x: x * Math.cos(lean) - y * Math.sin(lean),
      y: x * Math.sin(lean) + y * Math.cos(lean) + body.hipY + pose.y,
    };
  };
  const arm = (side: 1 | -1, hand: Pt) => {
    const root = shoulder(side);
    // From the front the elbow hangs: of the two solutions take the lower one.
    return limb(root, hand, body.upperArm, body.foreArm, view === "side" || hand.x >= root.x ? 1 : -1);
  };
  const [hipL, hipR] = hips(body, pose.y, view);
  return {
    armL: arm(-1, pose.handL),
    armR: arm(1, pose.handR),
    legL: limb(hipL, pose.footL, body.thigh, body.shin, view === "side" ? -1 : 1),
    legR: limb(hipR, pose.footR, body.thigh, body.shin, -1),
  };
}

/** Lowers the hips until both feet can be reached, so a planted foot never lifts off the floor. */
export function settle(body: Body, pose: Pose, view: View): Pose {
  const reach = body.thigh + body.shin - SLACK;
  const [hipL, hipR] = hips(body, 0, view);
  const need = (hip: Pt, foot: Pt) => foot.y - Math.sqrt(Math.max(0, reach * reach - (foot.x - hip.x) ** 2)) - hip.y;
  return { ...pose, y: Math.max(pose.y, need(hipL, pose.footL), need(hipR, pose.footR)) };
}

export function mixPose(a: Pose, b: Pose, k: number): Pose {
  const n = (p: number, q: number) => p + (q - p) * k;
  const pt = (p: Pt, q: Pt): Pt => ({ x: n(p.x, q.x), y: n(p.y, q.y) });
  return {
    y: n(a.y, b.y), lean: n(a.lean, b.lean), head: n(a.head, b.head),
    handL: pt(a.handL, b.handL), handR: pt(a.handR, b.handR),
    footL: pt(a.footL, b.footL), footR: pt(a.footR, b.footR),
  };
}

export function toLocal(p: Pt, at: { x: number; y: number; scale: number; flip: boolean }): Pt {
  return { x: ((p.x - at.x) / at.scale) * (at.flip ? -1 : 1), y: (p.y - at.y) / at.scale };
}

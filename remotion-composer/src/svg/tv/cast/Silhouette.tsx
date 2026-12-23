import React from "react";
import { FONT } from "../../core";
import { Actor } from "../Actor";
import type { Character } from "../Actor";
import { INK, InkContext, Shape, oval } from "../ink";
import { sitPose } from "../skeleton";
import { mom } from "./mom";
import { shoe } from "./parts";
import { pupil } from "./pupil";
import { youth } from "./youth";

// Real people in true stories. Never a face or a likeness: one flat shape, and nothing here takes a mood.
const FILL = "#3d4160";
const flat = (front: string, side: string): Character["Torso"] => ({ view }) => <Shape d={view === "front" ? front : side} fill={FILL} />;
const Hand: Character["Hand"] = () => <Shape d="M-20 -16Q-30 12 -20 32Q-4 42 14 34Q30 22 22 -14Q0 -24 -20 -16Z" fill={FILL} />;
const limb = (w: [number, number]) => ({ fill: FILL, shade: FILL, w });

const PEOPLE: Record<"man" | "woman" | "child", Character> = {
  man: {
    body: youth.body, rest: youth.rest, seed: 3.5, Hand, Foot: shoe(FILL, FILL),
    // Side parting, ears, collar.
    Head: flat("M-60 -660Q-108 -676 -116 -726Q-142 -728 -140 -758Q-138 -782 -122 -780Q-140 -850 -112 -890Q-80 -938 -10 -934Q20 -960 74 -938Q132 -912 126 -840L120 -780Q138 -782 140 -758Q142 -728 116 -726Q108 -676 60 -660L52 -620H-52Z",
      "M-50 -650Q-122 -690 -126 -780Q-134 -880 -66 -922Q-10 -952 40 -936Q88 -966 112 -922Q128 -890 108 -856Q116 -826 114 -800L134 -748Q138 -734 120 -730L122 -710L112 -702Q116 -684 104 -668Q80 -652 44 -656L48 -620H-54Z"),
    Torso: flat("M-54 -640L0 -622L54 -640L112 -618Q138 -470 132 -306Q0 -286 -132 -306Q-138 -470 -112 -618Z", "M-58 -644L52 -646L62 -624Q104 -550 110 -450Q112 -370 100 -306Q0 -288 -98 -308Q-112 -420 -98 -520Q-90 -600 -58 -644Z"),
    arm: limb([68, 52]), leg: limb([80, 66]),
  },
  woman: {
    body: mom.body, rest: mom.rest, seed: 4.1, Hand, Foot: shoe(FILL, FILL, 0.88),
    // Hair up in a bun, narrow waist, skirt.
    Head: flat("M-34 -896Q-52 -962 0 -966Q52 -962 34 -896Q132 -888 126 -780Q124 -730 114 -690Q104 -632 44 -610L40 -572H-40L-44 -610Q-104 -632 -114 -690Q-124 -730 -126 -780Q-132 -888 -34 -896Z",
      "M-96 -868Q-150 -900 -136 -850Q-172 -838 -154 -798Q-142 -770 -118 -778Q-120 -690 -56 -632L-46 -572H36L34 -606Q86 -602 96 -622Q106 -640 104 -654L114 -662L112 -682Q130 -686 126 -700L108 -752Q116 -800 100 -840Q70 -900 0 -902Q-60 -902 -96 -868Z"),
    Torso: flat("M-42 -592H42L92 -574Q98 -490 70 -424Q108 -320 150 -190Q0 -160 -150 -190Q-108 -320 -70 -424Q-98 -490 -92 -574Z", "M-44 -592H38L54 -570Q86 -500 62 -424Q104 -310 124 -190Q0 -164 -120 -192Q-100 -320 -66 -430Q-86 -520 -44 -592Z"),
    arm: limb([54, 42]), leg: limb([58, 48]),
  },
  child: {
    body: pupil.body, rest: pupil.rest, seed: 4.7, Hand: () => <Shape d={oval(0, 2, 17, 16)} fill={FILL} />, Foot: shoe(FILL, FILL, 0.75),
    // Tuft of hair, big round head, short trousers.
    Head: flat("M-18 -604Q-14 -640 22 -650Q16 -626 40 -624Q30 -612 30 -604Q140 -592 134 -468Q134 -456 132 -448Q152 -446 150 -424Q146 -402 126 -406Q114 -350 60 -336L40 -318H-40L-60 -336Q-114 -350 -126 -406Q-146 -402 -150 -424Q-152 -446 -132 -448Q-134 -456 -134 -468Q-140 -592 -18 -604Z",
      "M-14 -604Q-14 -640 22 -650Q14 -626 38 -624Q28 -612 28 -604Q124 -592 122 -482L140 -424Q142 -410 126 -408L128 -392L116 -384Q120 -364 106 -348Q80 -334 40 -338L34 -318H-40L-46 -338Q-122 -360 -130 -450Q-134 -592 -14 -604Z"),
    Torso: flat("M-40 -334H40L66 -322Q82 -240 80 -140Q0 -122 -80 -140Q-82 -240 -66 -322Z", "M-40 -334H34L46 -322Q72 -240 70 -140Q0 -122 -66 -142Q-72 -250 -40 -334Z"),
    arm: limb([46, 38]), leg: limb([54, 46]),
  },
};

export const Silhouette: React.FC<Omit<React.ComponentProps<typeof Actor>, "who" | "face"> & {
  who: keyof typeof PEOPLE; sit?: boolean;
}> = ({ who, sit, pose, ...rest }) => {
  const person = PEOPLE[who];
  return (
    <InkContext.Provider value={FILL}>
      <Actor {...rest} who={person} pose={sit ? { ...sitPose(person.body, person.rest[rest.view], rest.view), ...pose } : pose} face={{ mood: "normal" }} />
    </InkContext.Provider>
  );
};

/** Goes with every Silhouette. Put it after the Shot, not inside: the camera must not move it. */
export const IllustrationTag: React.FC<{ text?: string }> = ({ text = "minh hoạ" }) => {
  const w = text.length * 19 + 56;
  return (
    <svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", inset: 0 }}>
      <rect x={60} y={236} width={w} height={60} rx={30} fill="#fff8ea" stroke={INK} strokeWidth={4} />
      <text x={60 + w / 2} y={277} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={34} fill={INK}>{text}</text>
    </svg>
  );
};

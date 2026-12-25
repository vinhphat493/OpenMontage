import React from "react";
import type { Place } from "../Shot";
import { Station } from "./Station";

/** The station once the train has left. The bench stands further in, so the app buttons do not cover the cat. Light spots: STATION_GLOWS. */
export const EmptyStation: Place = ({ cam, t }) => <Station cam={cam} t={t} train={false} bench={-70} />;

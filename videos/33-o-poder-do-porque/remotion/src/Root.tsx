import React from "react";
import { Composition } from "remotion";
import { Porque } from "./Porque";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Porque" component={Porque} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);

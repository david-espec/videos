import React from "react";
import { Composition } from "remotion";
import { Truques } from "./Truques";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Truques" component={Truques} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);

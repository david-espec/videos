import React from "react";
import { Composition } from "remotion";
import { Cartao } from "./Cartao";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Cartao" component={Cartao} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);

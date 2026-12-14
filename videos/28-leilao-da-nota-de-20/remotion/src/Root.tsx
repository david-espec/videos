import React from "react";
import { Composition } from "remotion";
import { Leilao } from "./Leilao";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Leilao" component={Leilao} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);

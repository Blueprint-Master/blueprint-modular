import React from "react";

import type { TitleProps } from "./bpm";

export function Title({ children }: TitleProps) {
  return (
    <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "1.5rem" }}>
      {children}
    </h1>
  );
}

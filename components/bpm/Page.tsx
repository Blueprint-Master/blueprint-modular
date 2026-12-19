"use client";

import React from "react";

/**
 * @component bpm.page
 * @description Conteneur de page centré et borné pour du contenu React fourni.
 * @example bpm.page({ children: <Content /> })
 * @param {object} props
 * @param {React.ReactNode} props.children - Contenu local de la page. Obligatoire.
 * @forbidden publication, navigation, injection HTML, effets distants
 */
export interface PageProps {
  children: React.ReactNode;
}

/** Local layout frame; it intentionally owns no routing or remote effect. */

export function Page({ children }: PageProps) {
  return (
    <div
      style={{
        fontFamily: "system-ui, sans-serif",
        maxWidth: 900,
        margin: "0 auto",
        padding: "2rem 1rem",
      }}
    >
      {children}
    </div>
  );
}

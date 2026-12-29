export const palettes = {
  Encre: ["#153758", "#faf8f3", "#142c43", "#b37e3e"],
  Épicéa: ["#205548", "#f4f6ed", "#173631", "#a46c32"],
  Argile: ["#993c26", "#fff8ef", "#412c29", "#bb7438"],
  Azur: ["#224eae", "#f5f8fe", "#182845", "#527cb9"],
  Minuit: ["#f5c97b", "#0e2036", "#f3f5fc", "#89b9e0"],
  Obsidienne: ["#a2dbd4", "#192727", "#f3faf5", "#b49465"],
};
export const modelPalettes = {
  site: "Encre",
  desktop: "Épicéa",
  app: "Minuit",
  extension: "Argile",
};

// Only named finishes cross the frame boundary. No project content or CSS.
export function isPalette(name) {
  return typeof name === "string" && Object.hasOwn(palettes, name);
}

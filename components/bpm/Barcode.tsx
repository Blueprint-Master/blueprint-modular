"use client";

import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.barcode
 * @description Code-barres SVG, EAN-13 ou Code 128 B sur ASCII imprimable.
 */
export interface BarcodeProps {
  value: string;
  format?: "EAN13" | "CODE128";
  height?: number;
  width?: number;
  lineColor?: string;
  background?: string;
  className?: string;
}

/**
 * @component bpm.barcode
 * @description Encodage SVG local en EAN-13 ou Code 128 B avec clé de contrôle et marges de lecture. En cas de valeur invalide, affiche une erreur sans code-barres.
 * @example
 * bpm.barcode({ value: "ABC123456", format: "CODE128", height: 60 })
 *
 * @param {object} props
 * @param {string} props.value - EAN13 attend 12 chiffres ou 13 avec clé correcte. CODE128 accepte les caractères ASCII imprimables (32 à 126).
 * @param {"EAN13"|"CODE128"} [props.format="CODE128"] - Format du code-barres. Optionnel.
 * @param {number} [props.height=60] - Hauteur des barres. Optionnel.
 * @param {number} [props.width=2] - Largeur d’un module en pixels. Optionnel.
 * @param {string} [props.lineColor="#000000"] - Couleur des barres, à garder foncée. Optionnel.
 * @param {string} [props.background="#ffffff"] - Couleur de fond, à garder claire. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.qrCode, bpm.labelValue
 * @parent bpm.card, bpm.table, bpm.filePreview
 * @forbidden URL ou vCard — utiliser bpm.qrCode
 */
export function Barcode({
  value,
  format = "CODE128",
  height = 60,
  width = 2,
  lineColor = "#000000",
  background = "#ffffff",
  className = "",
}: BarcodeProps) {
  const en = useBpmLocale() === "en";
  const issue = (message: string) => (
    <div className={"bpm-barcode " + className} role="status"
      style={{ color: "var(--bpm-text-secondary)", fontSize: "var(--bpm-font-size-sm)" }}>
      {message}
    </div>
  );
  if (!value || typeof value !== "string") return issue(en ? "No value" : "Pas de valeur");
  if (format !== "CODE128" && format !== "EAN13") {
    return issue(en ? "Unknown barcode format" : "Format de code-barres inconnu");
  }
  const code = format === "EAN13" ? ean13(value) : code128B(value);
  if (!code) {
    if (format === "EAN13") {
      return issue(en ? "Enter 12 digits or 13 with a valid check digit." : "Saisissez 12 chiffres ou 13 avec une clé valide.");
    }
    return issue(en ? "Code 128 B requires printable ASCII." : "Le Code 128 B exige des caractères ASCII imprimables.");
  }
  const totalWidth = code.bits.length * width;
  if (!Number.isFinite(width) || !Number.isFinite(height) || !Number.isFinite(totalWidth) || width <= 0 || height <= 0) {
    return issue(en ? "Invalid dimensions" : "Dimensions invalides");
  }
  // The quiet zones belong to the SVG itself, even when printed without its caption.
  // Never squeeze a module to fit a card. Narrow hosts scroll inside this wrapper.
  return (
    <div className={"bpm-barcode " + className} tabIndex={0} role="group" aria-label={en ? "Barcode" : "Code-barres"}
      style={{ background, display: "inline-block", maxWidth: "100%", overflowX: "auto", direction: "ltr" }}>
      <svg xmlns="http://www.w3.org/2000/svg" width={totalWidth} height={height}
        style={{ display: "block", maxWidth: "none" }} role="img"
        aria-label={`${format === "EAN13" ? "EAN-13" : "Code 128 B"} · ${code.text}`}
        shapeRendering="crispEdges">
        <rect width="100%" height="100%" fill={background} />
        {Array.from(code.bits.matchAll(/1+/g), ({ index, 0: run }) => (
          <rect key={index} x={index! * width} y={0} width={run.length * width} height={height} fill={lineColor} />
        ))}
      </svg>
      <div aria-hidden="true" style={{
        width: totalWidth, whiteSpace: "pre", fontVariantNumeric: "tabular-nums",
        fontSize: "var(--bpm-font-size-sm)", textAlign: "center", color: lineColor,
      }}>{code.text}</div>
    </div>
  );
}

// ISO/IEC 15420. The first digit selects the L/G parity of the six left digits.
// R is the complement of L. G is R read backwards.
const LEFT = [
  "0001101", "0011001", "0010011", "0111101", "0100011",
  "0110001", "0101111", "0111011", "0110111", "0001011",
];
const RIGHT = LEFT.map(bits => bits.replace(/[01]/g, bit => bit === "0" ? "1" : "0"));
const EVEN = RIGHT.map(bits => [...bits].reverse().join(""));
const PARITY = [
  "LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG",
  "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL",
];
function ean13(value: string) {
  if (!/^[0-9]{12,13}$/.test(value)) return null;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(value[i]) * (i % 2 ? 3 : 1);
  const text = value.slice(0, 12) + (10 - sum % 10) % 10;
  if (value.length === 13 && text !== value) return null;
  const parity = PARITY[Number(text[0])];
  let bits = "0".repeat(11) + "101";
  for (let i = 1; i <= 6; i++) {
    bits += (parity[i - 1] === "L" ? LEFT : EVEN)[Number(text[i])];
  }
  bits += "01010";
  for (let i = 7; i <= 12; i++) bits += RIGHT[Number(text[i])];
  return { text, bits: bits + "101" + "0".repeat(7) };
}

// ISO/IEC 15417. Each digit gives the width in modules, alternating bar/space.
// Values 0–102 can all occur in the checksum. STOP ends with a two-module bar.
const CODE128 = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312",
  "132212", "221213", "221312", "231212", "112232", "122132", "122231", "113222",
  "123122", "123221", "223211", "221132", "221231", "213212", "223112", "312131",
  "311222", "321122", "321221", "312212", "322112", "322211", "212123", "212321",
  "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121",
  "313121", "211331", "231131", "213113", "213311", "213131", "311123", "311321",
  "331121", "312113", "312311", "332111", "314111", "221411", "431111", "111224",
  "111422", "121124", "121421", "141122", "141221", "112214", "112412", "122114",
  "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112",
  "421211", "212141", "214121", "412121", "111143", "111341", "131141", "114113",
  "114311", "411113", "411311", "113141", "114131", "311141", "411131", "211412",
  "211214", "211232", "2331112",
].map(pattern => [...pattern].map((w, i) => (i % 2 ? "0" : "1").repeat(Number(w))).join(""));

function code128B(text: string) {
  if (/[^ -~]/.test(text)) return null;
  let checksum = 104;
  let bits = "0".repeat(10) + CODE128[104];
  for (let i = 0; i < text.length; i++) {
    const symbol = text.charCodeAt(i) - 32;
    checksum = (checksum + (i + 1) * symbol) % 103;
    bits += CODE128[symbol];
  }
  return { text, bits: bits + CODE128[checksum] + CODE128[106] + "0".repeat(10) };
}

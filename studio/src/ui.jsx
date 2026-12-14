import React from "react";
import { bpm } from "@blueprint-modular/core";
export const box = (className, children, style) =>
  bpm.container({ className, children, style });
export const copy = (children, className = "") =>
  bpm.text({ children, className });
export const heading = (level, children, className = "") =>
  bpm["title" + level]({ children, className });
export const button = (label, onClick, variant = "ghost", extra = {}) =>
  bpm.button({ children: label, onClick, variant, size: "md", ...extra });
export const keyed = (list, fn) =>
  list.map((item, index) => (
    <React.Fragment key={item.id ?? index}>{fn(item, index)}</React.Fragment>
  ));
export const modal = (title, children, onClose, size = "medium") =>
  bpm.modal({ title, children, isOpen: true, onClose, size });

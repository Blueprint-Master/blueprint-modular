import React from "react";
import { bpm } from "@blueprint-modular/core";
import { summary } from "./model.js";

// Bindings are data references, never JavaScript expressions.
function bind(value, scope) {
  if (Array.isArray(value)) return value.map((v) => bind(v, scope));
  if (value && typeof value === "object") {
    if (Object.hasOwn(value, "$bind")) return scope[value.$bind];
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) => [key, bind(v, scope)]),
    );
  }
  return value;
}
export function renderNode(node, spec, data) {
  const scope = {
    intent: spec.intent,
    title: data.title,
    rows: data.rows,
    fields: data.fields,
    source: data.source,
    unit: data.unit,
    last: summary(data, "last"),
    minimum: summary(data, "min"),
    maximum: summary(data, "max"),
  };
  const props = bind(node.props ?? {}, scope);
  if (node.children?.length)
    props.children = node.children.map((child, i) => (
      <React.Fragment key={i}>{renderNode(child, spec, data)}</React.Fragment>
    ));
  return bpm[node.component.slice(4)](props);
}

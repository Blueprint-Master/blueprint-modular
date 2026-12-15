"use client";

import React, { useState } from "react";

/**
 * @component bpm.treeview
 * @description Arborescence hiérarchique dépliable avec sélection de nœud.
 * @example
 * bpm.treeview({ nodes: [{ id: "1", label: "Parent", children: [{ id: "1.1", label: "Enfant" }] }], onSelect: handleSelect })
 *
 * @param {object} props
 * @param {TreeviewNode[]} [props.nodes=[]] - Liste des nœuds racines (id, label, children, defaultOpen). Optionnel.
 * @param {function} [props.onSelect] - Callback à la sélection d'un nœud (node). Optionnel.
 * @param {string|null} [props.selectedId=null] - ID du nœud sélectionné. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.sidebar, bpm.accordion, bpm.menu
 * @parent bpm.card, bpm.drawer, bpm.masterDetail
 * @forbidden Hiérarchie d'organisation — utiliser bpm.orgChart
 */
export interface TreeviewNode {
  id: string;
  label: React.ReactNode;
  children?: TreeviewNode[];
  defaultOpen?: boolean;
}

/**
 * @component bpm.treeview
 * @description Arbre de nœuds repliables et sélectionnables.
 */
export interface TreeviewProps {
  nodes?: TreeviewNode[];
  onSelect?: (node: TreeviewNode) => void;
  selectedId?: string | null;
  className?: string;
}

function TreeNode(props: {
  node: TreeviewNode;
  level: number;
  onSelect?: (node: TreeviewNode) => void;
  selectedId?: string | null;
}) {
  const { node, level, onSelect, selectedId } = props;
  const [open, setOpen] = useState(node.defaultOpen ?? false);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedId === node.id;

  return (
    <div className="bpm-treeview-node">
      <div
        className="flex items-center gap-1 py-1 px-2 rounded cursor-pointer"
        style={{
          paddingLeft: level * 12 + 8,
          background: isSelected ? "var(--bpm-bg-secondary)" : "transparent",
          color: "var(--bpm-text-primary)",
        }}
      >
        {hasChildren ? (
          <button
            type="button"
            className="w-5 h-5 flex items-center justify-center border-0 bg-transparent cursor-pointer text-xs"
            onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
            style={{ color: "var(--bpm-text-secondary)" }}
            aria-label={typeof node.label === "string" ? node.label : node.id}
            aria-expanded={open}
          >
            {open ? "-" : ">"}
          </button>
        ) : (
          <span className="w-5 inline-block" />
        )}
        {onSelect ? (
          <button type="button" className="text-sm" aria-pressed={isSelected}
            style={{ textAlign: "start", background: "transparent", color: "inherit", flex: 1, border: 0 }}
            onClick={() => onSelect(node)}>{node.label}</button>
        ) : <span className="text-sm">{node.label}</span>}
      </div>
      {hasChildren ? (
        <div hidden={!open} className={`bpm-treeview-children ${open ? "bpm-treeview-children--expanded" : ""}`.trim()}>
          {node.children!.map((child) => (
            <TreeNode key={child.id} node={child} level={level + 1} onSelect={onSelect} selectedId={selectedId} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Treeview(props: TreeviewProps) {
  const { nodes = [], onSelect, selectedId = null, className = "" } = props;
  return (
    <div
      className={"bpm-treeview border rounded-lg overflow-hidden " + className}
      style={{ borderColor: "var(--bpm-border)", background: "var(--bpm-bg-primary)" }}
    >
      {nodes.map((node) => (
        <TreeNode key={node.id} node={node} level={0} onSelect={onSelect} selectedId={selectedId} />
      ))}
    </div>
  );
}

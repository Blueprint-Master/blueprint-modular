"use client";

import React, { useMemo } from "react";
import { useBpmLocale } from "./i18n";

export type DecisionNode = {
  id: string;
  kind: "question" | "action" | "result";
  label: string;
  branches?: { label: string; targetId: string }[];
};

/**
 * @component bpm.decisionTree
 * @description Arbre de décision interactif (questions, actions, résultats).
 */
export type DecisionTreeProps = {
  rootId: string;
  nodes: DecisionNode[];
  currentNodeId?: string;
  onNodeClick: (nodeId: string, branch?: { label: string; targetId: string }) => void;
};

function NodeBox({
  node,
  isCurrent,
  onSelect,
}: {
  node: DecisionNode;
  isCurrent: boolean;
  onSelect: () => void;
}) {
  const baseBorder = isCurrent ? "2px solid var(--bpm-accent)" : "1px solid var(--bpm-border)";
  const baseBg = isCurrent
    ? "color-mix(in srgb, var(--bpm-accent) 14%, var(--bpm-surface))"
    : "var(--bpm-surface)";

  // Longer questions need the wrapping rectangular layout.
  if (node.kind === "question" && node.label.length <= 12) {
    const size = 88;
    return (
      <button
        type="button"
        onClick={onSelect}
        style={{
          width: size + 32,
          height: size + 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "none",
          background: "transparent",
          cursor: "pointer",
          padding: 0,
        }}
        aria-current={isCurrent ? "step" : undefined}
      >
        <div
          style={{
            width: size,
            height: size,
            transform: "rotate(45deg)",
            border: baseBorder,
            borderRadius: "var(--bpm-radius-sm)",
            background: baseBg,
            boxShadow: isCurrent ? "var(--bpm-shadow-sm)" : undefined,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              transform: "rotate(-45deg)",
              fontSize: 12,
              fontWeight: 600,
              color: "var(--bpm-text-primary)",
              padding: 8,
              textAlign: "center",
              maxWidth: size - 16,
            }}
          >
            {node.label}
          </span>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      style={{
        minWidth: 120,
        maxWidth: 220,
        overflowWrap: "anywhere",
        padding: "12px 14px",
        borderRadius: "var(--bpm-radius)",
        border: baseBorder,
        background: baseBg,
        color: "var(--bpm-text-primary)",
        fontSize: 13,
        fontWeight: node.kind === "action" ? 600 : 500,
        cursor: "pointer",
        textAlign: "center",
        boxShadow: isCurrent ? "var(--bpm-shadow-sm)" : undefined,
      }}
      aria-current={isCurrent ? "step" : undefined}
    >
      {node.label}
    </button>
  );
}

function BranchRow({
  branch,
  onBranch,
}: {
  branch: { label: string; targetId: string };
  onBranch: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onBranch}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderRadius: "var(--bpm-radius-sm)",
        border: "1px solid var(--bpm-border)",
        background: "var(--bpm-bg-secondary, var(--bpm-surface))",
        color: "var(--bpm-text-primary)",
        fontSize: 12,
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "var(--bpm-radius-sm)",
          background: "var(--bpm-accent)",
          flexShrink: 0,
        }}
      />
      {branch.label}
    </button>
  );
}

function TreeSubtree({
  nodeId,
  nodeMap,
  currentNodeId,
  onNodeClick,
}: {
  nodeId: string;
  nodeMap: Map<string, DecisionNode>;
  currentNodeId?: string;
  onNodeClick: DecisionTreeProps["onNodeClick"];
}) {
  const node = nodeMap.get(nodeId);
  if (!node) {
    return (
      <div style={{ fontSize: 12, color: "var(--bpm-error)" }}>Unknown node: {nodeId}</div>
    );
  }

  const isCurrent = node.id === currentNodeId;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <NodeBox
        node={node}
        isCurrent={isCurrent}
        onSelect={() => onNodeClick(node.id)}
      />

      {node.branches && node.branches.length > 0 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 10,
            maxWidth: 480,
            marginTop: 4,
          }}
        >
          {node.branches.map((b) => (
            <div className="bpm-decision-branch" role="group" aria-label={node.label + " → " + b.label}
              key={`${node.id}-${b.label}-${b.targetId}`} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <BranchRow
                branch={b}
                onBranch={() => onNodeClick(node.id, b)}
              />
              <div
                style={{
                  width: 2,
                  minHeight: 16,
                  background: "var(--bpm-border)",
                  flexShrink: 0,
                }}
              />
              <TreeSubtree
                nodeId={b.targetId}
                nodeMap={nodeMap}
                currentNodeId={currentNodeId}
                onNodeClick={onNodeClick}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * @component bpm.decisionTree
 * @description Arbre de décision interactif avec questions (losanges), actions et résultats navigables.
 * @example
 * bpm.decisionTree({ rootId: "q1", nodes: [{ id: "q1", kind: "question", label: "Montant supérieur à 1 000 € ?", branches: [{ label: "Oui", targetId: "a1" }, { label: "Non", targetId: "r1" }] }, { id: "a1", kind: "action", label: "Demander une validation" }, { id: "r1", kind: "result", label: "Accord direct" }], currentNodeId: "q1", onNodeClick: handleClick })
 *
 * @param {object} props
 * @param {string} props.rootId - ID du nœud racine. Obligatoire.
 * @param {DecisionNode[]} props.nodes - Liste des nœuds {id, kind, label, branches?}. Obligatoire.
 * @param {string} [props.currentNodeId] - ID du nœud actif. Optionnel.
 * @param {function} props.onNodeClick - Callback (nodeId, branch?). Obligatoire.
 *
 * @associated bpm.flowDiagram, bpm.stepper
 */
export function DecisionTree({ rootId, nodes, currentNodeId, onNodeClick }: DecisionTreeProps) {
  const locale = useBpmLocale();
  const nodeMap = useMemo(() => {
    const m = new Map(nodes.map(node => [node.id, node]));
    if (m.size !== nodes.length) return null;
    // Check reachable paths before mounting any controls. A shared leaf
    // is valid, an edge back to a node on the current path is not.
    const active = new Set<string>();
    const checked = new Set<string>();
    const stack = [{ id: rootId, leaving: false }];
    while (stack.length) {
      const { id, leaving } = stack.pop()!;
      if (leaving) {
        checked.add(id);
        active.delete(id);
        continue;
      }
      if (checked.has(id)) continue;
      const node = m.get(id);
      if (!node || active.has(id)) return null;
      active.add(id);
      stack.push({ id, leaving: true });
      for (const branch of node.branches ?? []) {
        stack.push({ id: branch.targetId, leaving: false });
      }
    }
    return m;
  }, [nodes, rootId]);

  if (!nodeMap) {
    return <p role="alert">{locale === "fr" ? "Parcours invalide" : "Invalid path"}</p>;
  }

  return (
    <div
      style={{
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius)",
        background: "var(--bpm-surface)",
        color: "var(--bpm-text-primary)",
        padding: 20,
        overflow: "auto",
      }}
    >
      <TreeSubtree
        nodeId={rootId}
        nodeMap={nodeMap}
        currentNodeId={currentNodeId}
        onNodeClick={onNodeClick}
      />
    </div>
  );
}

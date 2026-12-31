# bpm.approvalFlow

Multi-step approval workflow: approved, pending, rejected. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Flux de validation multi-étapes (approuvé / en attente / rejeté).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.approvalFlow({ steps: [{ id: "1", approver: "Marie", status: "approved" }, { id: "2", approver: "Jean", status: "pending" }] })
```

## Props

A star marks a required prop.

```ts
steps*: ApprovalStep[]
  onApprove?: (stepId: string, comment?: string) => void
  onReject?: (stepId: string, comment?: string) => void
  direction?: "horizontal" | "vertical"
  showCommentInput?: boolean
  className?: string
```

## Types

```ts
interface ApprovalStep {
  id: string;
  approver: string;
  role?: string;
  status: "pending" | "approved" | "rejected" | "skipped";
  comment?: string;
  date?: string;
  avatar?: string;
}
```

## When to use it

Présenter les approbateurs successifs et enregistrer leur décision avec un commentaire éventuel.

Avoid: Un parcours de saisie relève de bpm.wizardForm. Une validation visuelle ne confère aucun droit.

## Related

[bpm.statusTracker](https://blueprint-modular.com/composants/statustracker.md) · [bpm.commentThread](https://blueprint-modular.com/composants/commentthread.md) · [bpm.changelog](https://blueprint-modular.com/composants/changelog.md) · [bpm.stepper](https://blueprint-modular.com/composants/stepper.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md)

[Live demo](https://blueprint-modular.com/composants/approvalflow) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)

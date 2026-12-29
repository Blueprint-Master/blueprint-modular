/**
 * Module d'export d'applications générées (App Builder).
 * Contrats d'export et packager de sources déterministe.
 */

export type {
  GeneratedApp,
  DBSchema,
  TableDef,
  RelationDef,
  ExportPackage,
} from "./types";

export type { PreviewManager } from "./preview";
export type { AppPackager } from "./packager";
export { DeterministicAppPackager } from "./packager";

/** Pour les exports directs d'une BuilderSpec hors AppPackager. */
export { getBlueprintRCFileContent } from "@/lib/blueprint-identity";

// TODO Phase 2 : implémenter PreviewManager

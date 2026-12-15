import { interpret } from "../../components/bpm/interpret";
import { componentsForBlock, type ArtifactSpec } from "./contract";

// The host can re-read the quantities and verify which facts ground a judgment.
export function describeArtifact(spec: ArtifactSpec) {
  const observations = spec.blocks.flatMap((block, index) => {
    if (!("context" in block) || !block.context) return [];
    const { reference, direction } = block.context;
    if (reference === undefined || direction === undefined) return [];
    const baseline = { reference, direction, neutralBand: block.context.neutralBand };
    const observation = (label: string, value: number) => {
      const result = interpret(value, baseline);
      return {
        block: index, component: componentsForBlock[block.kind],
        label, value, unit: block.unit, ...block.context,
        differenceUnit: block.unit === "%" ? "pt" : block.unit,
        difference: result.level.status === "abstain" ? null : Number(result.level.difference.toPrecision(14)),
        assessment: result.level.status,
        ...(result.reason && { reason: result.reason }),
      };
    };
    if (block.kind === "indicator") return [observation(block.label, block.value)];
    return block.data.map(({ x, y }) => observation(x, y));
  });
  return { version: 1, spec, observations };
}

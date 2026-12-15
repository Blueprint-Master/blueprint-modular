import { expect, it } from "vitest";
import { describeArtifact } from "../lib/artifact/context";
import { artifactSpec } from "../lib/artifact/contract";

it("keeps unavailable differences explicit before JSON serialization", () => {
  const spec = artifactSpec.parse({
    title: "Test", blocks: [{kind:"indicator", label:"X", value:Number.MAX_VALUE,
      context:{reference:-Number.MAX_VALUE, direction:"higher_is_better"}}]
  });
  const result = describeArtifact(spec).observations[0];
  expect(result).toMatchObject({difference:null, assessment:"abstain", reason:"overflow"});
  expect(JSON.parse(JSON.stringify(result))).toMatchObject({difference:null, reason:"overflow"});
});

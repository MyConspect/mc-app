import assert from "node:assert/strict";
import test from "node:test";
import { resolveHandbookConceptId } from "./resolveHandbookConcept";

const concepts = [{ id: "what-is-react" }] as const;

test("resolveHandbookConceptId ignores concept-group section ids from activeConceptId", () => {
  const id = resolveHandbookConceptId(concepts, {
    activeConceptId: "concept-group-react-basics",
  });
  assert.equal(id, "");
});

test("resolveHandbookConceptId resolves real concept from activeConceptId", () => {
  const id = resolveHandbookConceptId(concepts, {
    activeConceptId: "what-is-react",
  });
  assert.equal(id, "what-is-react");
});

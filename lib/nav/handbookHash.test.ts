import assert from "node:assert/strict";
import test from "node:test";
import {
  formatHandbookHash,
  handbookHashFragmentBody,
  parseHandbookHashFragment,
} from "./handbookHash";

test("compound hash encodes concept group and concept", () => {
  assert.equal(
    formatHandbookHash(
      "concept-group-node-runtime-core",
      "what-to-learn-first",
    ),
    "#concept-group-node-runtime-core/what-to-learn-first",
  );
  assert.equal(
    handbookHashFragmentBody(
      "concept-group-node-runtime-core",
      "what-to-learn-first",
    ),
    "concept-group-node-runtime-core/what-to-learn-first",
  );
});

test("parseHandbookHashFragment splits compound fragments", () => {
  assert.deepEqual(
    parseHandbookHashFragment(
      "concept-group-node-runtime-core/what-to-learn-first",
    ),
    {
      sectionId: "concept-group-node-runtime-core",
      conceptId: "what-to-learn-first",
    },
  );
  assert.deepEqual(
    parseHandbookHashFragment("what-to-learn-first"),
    { sectionId: "", conceptId: "what-to-learn-first" },
  );
  assert.deepEqual(
    parseHandbookHashFragment("concept-group-node-runtime-core"),
    {
      sectionId: "concept-group-node-runtime-core",
      conceptId: "",
    },
  );
});
import assert from "node:assert/strict";
import { test } from "node:test";
import { isPathConceptOnTopic } from "./pathConceptOnTopic";

const introHref = "/en/computer-science/intro";
const introConcepts = [{ id: "programming", title: "Programming" }];

test("isPathConceptOnTopic matches exact path concept", () => {
  assert.equal(
    isPathConceptOnTopic(
      "/en/conspect/computer-science/intro/programming",
      introHref,
      "programming",
      introConcepts,
    ),
    true,
  );
});

test("isPathConceptOnTopic rejects sibling topic slugs", () => {
  assert.equal(
    isPathConceptOnTopic(
      "/en/conspect/computer-science/intro/programming-paradigm",
      introHref,
      "programming",
      introConcepts,
    ),
    false,
  );
  assert.equal(
    isPathConceptOnTopic(
      "/en/conspect/computer-science/intro/procedural-programming",
      introHref,
      "programming",
      introConcepts,
    ),
    false,
  );
});

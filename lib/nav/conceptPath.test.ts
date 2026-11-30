import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  conceptIdFromPathname,
  conceptPathHref,
  splitTopicAndConceptPath,
  stripTopicLeafHashFragment,
} from "./conceptPath";

describe("conceptPath", () => {
  it("builds path concept URLs", () => {
    assert.equal(
      conceptPathHref("/en/frontend/react", "hooks"),
      "/en/frontend/react/hooks",
    );
  });

  it("splits topic and concept segments", () => {
    const split = splitTopicAndConceptPath("/en/conspect/frontend/react/hooks");
    assert.deepEqual(split, {
      topicPath: "/frontend/react",
      conceptSegment: "hooks",
    });
  });

  it("does not prefix-resolve sibling topic slugs to shorter concept ids", () => {
    const introConcepts = [{ id: "programming", title: "Programming" }];
    assert.equal(
      conceptIdFromPathname(
        "/en/conspect/computer-science/intro/programming-paradigm",
        introConcepts,
      ),
      "programming-paradigm",
    );
    assert.equal(
      conceptIdFromPathname(
        "/en/conspect/computer-science/intro/programming",
        introConcepts,
      ),
      "programming",
    );
  });

  it("does not treat grouped topic leaf URLs as path concepts", () => {
    assert.equal(
      conceptIdFromPathname("/en/conspect/backend/nodejs/http", [
        { id: "http" },
      ]),
      "",
    );
  });

  it("strips hash fragments that repeat a topic leaf slug", () => {
    assert.equal(
      stripTopicLeafHashFragment(
        "/en/conspect/other/git/branching",
        "branching",
      ),
      "",
    );
    assert.equal(
      stripTopicLeafHashFragment(
        "/en/conspect/other/git/branching",
        "concept-group-remote",
      ),
      "concept-group-remote",
    );
  });
});

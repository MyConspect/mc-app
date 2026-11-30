import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { conceptPathHref, splitTopicAndConceptPath } from "./conceptPath";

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
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { isCatalogTopicLeafPath, isConceptLeafPathname } from "./conceptPath";
import { navConceptPathOnTopic } from "./topicTree";
import type { NavTopic } from "./types";

test("navConceptPathOnTopic matches hub-collapsed concept URLs", () => {
  const topic = {
    href: "/en/testing/fundamentals/tests-and-aaa",
    slug: "tests-and-aaa",
    title: "Tests and AAA",
    concepts: [
      {
        id: "testing-approaches-black-box-white-box-gray-box",
        title: "Testing approaches",
      },
    ],
  } as unknown as NavTopic;
  assert.equal(
    navConceptPathOnTopic(
      "/en/conspect/testing/fundamentals/testing-approaches-black-box-white-box-gray-box",
      topic,
    ),
    true,
  );
  assert.equal(
    navConceptPathOnTopic(
      "/en/conspect/testing/fundamentals/tests-and-aaa/other-concept",
      { ...topic, concepts: [{ id: "other-concept", title: "Other" }] },
    ),
    true,
  );
});

test("navConceptPathOnTopic rejects sibling slugs that prefix-match a concept id", () => {
  const intro = {
    href: "/en/computer-science/intro",
    slug: "intro",
    title: "Intro",
    concepts: [{ id: "programming", title: "Programming" }],
    nestedTopics: [
      {
        href: "/en/computer-science/intro/programming-paradigm",
        slug: "programming-paradigm",
        title: "Programming paradigm",
        concepts: [],
      },
    ],
  } as unknown as NavTopic;
  assert.equal(
    navConceptPathOnTopic(
      "/en/conspect/computer-science/intro/programming-paradigm",
      intro,
    ),
    false,
  );
  assert.equal(
    navConceptPathOnTopic(
      "/en/conspect/computer-science/intro/procedural-programming",
      intro,
    ),
    false,
  );
  assert.equal(
    navConceptPathOnTopic(
      "/en/conspect/computer-science/intro/programming",
      intro,
    ),
    true,
  );
});

test("concept leaf detection skips catalog topic URLs", () => {
  const conceptPath = "/en/conspect/computer-science/intro/programming";
  if (isCatalogTopicLeafPath(conceptPath)) {
    assert.equal(isConceptLeafPathname(conceptPath), false);
  } else {
    assert.equal(isConceptLeafPathname(conceptPath), true);
  }
});

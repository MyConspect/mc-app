import { isBehaviorQuestionsTopicSlug } from "./behaviorHub";

const BEHAVIOR_QUESTIONS_FILE = "0_behavior_questions.md";

type RedirectSectionTopicRef = {
  readonly slug: string;
  readonly title?: string;
  readonly file?: string;
  readonly grouping?: { readonly cluster?: string };
};

function isInterviewTasksSlug(slug: string): boolean {
  return slug.endsWith("-interview-tasks");
}

function isInterviewSlug(slug: string, title: string): boolean {
  if (isInterviewTasksSlug(slug)) {
    return false;
  }
  return slug.endsWith("-interview") || title === "Interview";
}

function isQuestionCluster(clusterId: string): boolean {
  return (
    clusterId === "interview" ||
    clusterId.endsWith("-interview") ||
    clusterId === "tasks" ||
    clusterId.endsWith("-tasks")
  );
}

/** Section for static redirects — mirrors `isInterviewSectionTopic` without importing `navUtils`. */
export function redirectHandbookSection(
  topic: RedirectSectionTopicRef,
): "interviews" | "conspect" {
  if (
    isBehaviorQuestionsTopicSlug(topic.slug) ||
    topic.file === BEHAVIOR_QUESTIONS_FILE
  ) {
    return "interviews";
  }
  if (
    isInterviewTasksSlug(topic.slug) ||
    isInterviewSlug(topic.slug, topic.title ?? "")
  ) {
    return "interviews";
  }
  if (isQuestionCluster(topic.grouping?.cluster ?? "")) {
    return "interviews";
  }
  return "conspect";
}

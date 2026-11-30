import {
  TRACK_IDS,
  getTopic,
  topicFromConspectSegments,
  topicHref,
  type TrackId,
} from "./index";
import { redirectHandbookSection } from "./redirectHandbookSection";

const TRACK_SET = new Set<string>(TRACK_IDS);

function trackSection(track: string): "conspect" | "interviews" {
  return track === "behavior" ? "interviews" : "conspect";
}

function splitHash(destination: string): { path: string; hash: string } {
  const hashIdx = destination.indexOf("#");
  if (hashIdx < 0) {
    return { path: destination, hash: "" };
  }
  return {
    path: destination.slice(0, hashIdx),
    hash: destination.slice(hashIdx),
  };
}

function applySection(
  localePrefix: string,
  section: "conspect" | "interviews",
  logicalSuffix: string,
): string {
  const core = logicalSuffix.startsWith("/")
    ? logicalSuffix
    : `/${logicalSuffix}`;
  return `${localePrefix}/${section}${core}`;
}

function resolveTopicFromLogicalPath(logical: string) {
  const segments = logical.split("/").filter(Boolean);
  if (segments.length === 0) {
    return undefined;
  }
  const track = segments[0]!;
  if (!TRACK_SET.has(track)) {
    return undefined;
  }
  const tail = segments.slice(1);
  if (tail.length === 0) {
    return undefined;
  }
  return (
    topicFromConspectSegments(track, tail) ??
    getTopic(track, tail[tail.length - 1]!)
  );
}

function canonConcreteDestination(path: string): string {
  const localeMatch = path.match(/^(\/:locale\(en\|ru\)|\/en)(\/.*)?$/);
  if (!localeMatch) {
    return path;
  }
  const localePrefix = localeMatch[1]!;
  const logical = localeMatch[2] ?? "";
  if (!logical || logical === "/") {
    return path;
  }
  const segments = logical.split("/").filter(Boolean);
  const track = segments[0];
  if (!track || !TRACK_SET.has(track)) {
    return path;
  }

  const topic = resolveTopicFromLogicalPath(logical);
  if (topic) {
    const section = redirectHandbookSection(topic);
    return applySection(localePrefix, section, topicHref(topic));
  }

  if (segments.length === 1) {
    return applySection(localePrefix, trackSection(track), `/${track}`);
  }

  return applySection(localePrefix, trackSection(track), logical);
}

function canonParameterizedDestination(path: string): string {
  return path.replace(
    /^(\/:locale\(en\|ru\)|\/en)\/(backend|frontend|computer-science|databases|testing|ai|behavior|advanced|other)(?=\/|:)/,
    (_, localePrefix: string, track: TrackId) =>
      `${localePrefix}/${trackSection(track)}/${track}`,
  );
}

/**
 * Hand-maintained redirect destinations in `redirects.ts` are authored as logical
 * catalog paths; Next should emit one hop to `/conspect` or `/interviews`.
 */
export function canonLegacyRedirectDestination(destination: string): string {
  if (
    destination.includes("/conspect/") ||
    destination.includes("/interviews/")
  ) {
    return destination;
  }
  if (
    destination === "/en" ||
    destination.includes(":track") ||
    destination === "/en/conspect/:track"
  ) {
    return destination;
  }

  const { path, hash } = splitHash(destination);
  if (path.includes(":")) {
    return canonParameterizedDestination(path) + hash;
  }
  return canonConcreteDestination(path) + hash;
}

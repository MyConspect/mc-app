import { describe, it, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { navigateTrackHeader } from "./navigateTrackHeader";
import type { TrackId } from "@/lib/catalog";

beforeEach(() => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      location: { hash: "", pathname: "/en/conspect/frontend/html" },
      history: { replaceState: mock.fn() },
      matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    },
  });
});

function stubNavigateTrackHeader(
  overrides: Partial<Parameters<typeof navigateTrackHeader>[0]> = {},
) {
  const event = { preventDefault: mock.fn() };
  const goToPath = mock.fn();
  const toggleTrackId = mock.fn();
  const patchFold = mock.fn();
  const switchTrackForNav = mock.fn();
  const ensureTrackOpen = mock.fn();
  const seedFoldForNavigateHref = mock.fn(() => ({}));
  const onNavigate = mock.fn();

  const base = {
    event,
    onSectionHome: false,
    hasSidebarChildren: true,
    searching: false,
    trackOpen: true,
    onThisTrack: true,
    stackPathPins: true,
    navigateHref: "/en/conspect/frontend",
    committedPathname: "/en/conspect/frontend/html",
    rootSectionId: "conspect" as const,
    trackId: "frontend" as TrackId,
    keepDrawerOpenOnTrackNav: true,
    onNavigate,
    goToPath,
    toggleTrackId,
    patchFold,
    switchTrackForNav,
    ensureTrackOpen,
    seedFoldForNavigateHref,
  };

  return {
    ...base,
    ...overrides,
    event: overrides.event ?? event,
    goToPath: overrides.goToPath ?? goToPath,
    toggleTrackId: overrides.toggleTrackId ?? toggleTrackId,
    patchFold: overrides.patchFold ?? patchFold,
    ensureTrackOpen: overrides.ensureTrackOpen ?? ensureTrackOpen,
  };
}

describe("navigateTrackHeader", () => {
  it("navigates to track hub when open on a deeper subject path", () => {
    const args = stubNavigateTrackHeader();
    const handled = navigateTrackHeader(args);
    assert.equal(handled, true);
    assert.equal(args.toggleTrackId.mock.callCount(), 0);
    assert.equal(args.patchFold.mock.callCount(), 1);
    assert.equal(args.ensureTrackOpen.mock.callCount(), 1);
    assert.equal(args.goToPath.mock.callCount(), 1);
    assert.equal(args.goToPath.mock.calls[0]?.arguments[0], "/en/conspect/frontend");
  });

  it("toggles closed on track hub when already open", () => {
    const args = stubNavigateTrackHeader({
      committedPathname: "/en/conspect/frontend",
    });
    const handled = navigateTrackHeader(args);
    assert.equal(handled, true);
    assert.equal(args.toggleTrackId.mock.callCount(), 1);
  });

  it("toggles closed when drilling another track off-route", () => {
    const args = stubNavigateTrackHeader({
      onThisTrack: false,
      committedPathname: "/en/conspect/frontend/html",
      trackId: "backend" as TrackId,
      navigateHref: "/en/conspect/backend",
    });
    const handled = navigateTrackHeader(args);
    assert.equal(handled, true);
    assert.equal(args.toggleTrackId.mock.callCount(), 1);
  });
});
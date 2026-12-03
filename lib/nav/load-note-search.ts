"use server";

import { DEFAULT_CONTENT_LOCALE } from "@/lib/i18n/locales";
import { getHandbookNav } from "@/lib/nav/build-nav-for-locale";
import type { NoteSearchEntry } from "@/lib/nav/search-sidebar";

export async function loadHandbookNoteSearch(): Promise<
  readonly NoteSearchEntry[]
> {
  return getHandbookNav(DEFAULT_CONTENT_LOCALE).getNoteSearch();
}

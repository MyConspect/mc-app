import { SITE_UPDATED_ISO } from "@/lib/generated/site-updated";

export function siteUpdatedDisplay(): { dateTime: string; label: string } {
  const date = new Date(SITE_UPDATED_ISO);
  if (Number.isNaN(date.getTime())) {
    return { dateTime: "", label: "—" };
  }

  const dateTime = SITE_UPDATED_ISO.slice(0, 10);
  const label = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  return { dateTime, label };
}

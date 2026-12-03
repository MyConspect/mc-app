import { redirect } from "next/navigation";

/** Home is not a handbook leaf — send readers into the Conspect tree. */
export default function HomePage() {
  redirect("/conspect");
}

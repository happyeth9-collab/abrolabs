import type { Metadata } from "next";
import WorkIndex from "@/components/WorkIndex";
import { getSiteData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Work",
  description: "Websites, systems, bots, networks and brands built by AbroLabs.",
};

export default async function Page() {
  const data = await getSiteData();
  return <WorkIndex data={data} />;
}

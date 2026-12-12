import type { Metadata } from "next";
import WorkIndex from "@/components/WorkIndex";
import { getSiteData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Work",
  description: "Websites, systems, Telegram bots, networks, CCTV and brands built by AbroLabs in Addis Ababa and Sheger City, Ethiopia.",
  alternates: { canonical: "/work" },
};

export default async function Page() {
  const data = await getSiteData();
  return <WorkIndex data={data} />;
}

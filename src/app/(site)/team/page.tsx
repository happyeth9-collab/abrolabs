import type { Metadata } from "next";
import TeamPage from "@/components/TeamPage";
import { getSiteData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Team",
  description: "The leaders, developers, designers and engineers behind AbroLabs.",
};

export default async function Page() {
  const data = await getSiteData();
  return <TeamPage data={data} />;
}

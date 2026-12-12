import type { Metadata } from "next";
import TeamPage from "@/components/TeamPage";
import { getSiteData } from "@/lib/data";
import { leaderOf } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { team } = await getSiteData();
  const lead = leaderOf(team);
  const names = team.filter((m) => m.name && m.name !== "AbroLabs").map((m) => m.name);
  return {
    title: "Team",
    description: `${lead ? `AbroLabs is led by ${lead.name}. ` : ""}Meet the developers, designers and engineers behind AbroLabs in Addis Ababa${names.length ? `: ${names.join(", ")}` : ""}.`,
    alternates: { canonical: "/team" },
  };
}

export default async function Page() {
  const data = await getSiteData();
  return <TeamPage data={data} />;
}

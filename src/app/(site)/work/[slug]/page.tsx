import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectPage from "@/components/ProjectPage";
import { getSiteData } from "@/lib/data";

// Known projects are prerendered; ones added later render on first visit and are then cached.
export async function generateStaticParams() {
  const { projects } = await getSiteData();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getSiteData();
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title_en ?? "Project",
    description: p.summary_en ?? undefined,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { images: p.image_url ? [p.image_url] : undefined },
  };
}

export default async function Page({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const { projects, settings, services } = await getSiteData();
  const index = projects.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  const svc = services.find((s) => s.slug === projects[index].service);
  return (
    <ProjectPage
      project={projects[index]}
      next={next}
      settings={settings}
      index={index}
      service={svc}
    />
  );
}

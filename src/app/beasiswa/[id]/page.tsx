import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { scholarships } from "@/lib/scholarships";
import ScholarshipOverviewContent from "./scholarship-overview-content";

export const instant = false;

export function generateStaticParams() {
  return scholarships.map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/beasiswa/[id]">): Promise<Metadata> {
  const { id } = await params;
  const scholarship = scholarships.find((item) => item.id === id);

  return {
    title: scholarship
      ? `${scholarship.title} — Ruang Asa`
      : "Beasiswa — Ruang Asa",
    description: scholarship?.description,
  };
}

export default async function ScholarshipOverview({
  params,
}: PageProps<"/beasiswa/[id]">) {
  const { id } = await params;
  const scholarship = scholarships.find((item) => item.id === id);

  if (!scholarship) notFound();

  return <ScholarshipOverviewContent scholarship={scholarship} />;
}

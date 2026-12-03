import { scholarships } from "@/lib/scholarships";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID");

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim().slice(0, 100);
  const field = (searchParams.get("field") ?? "").trim();

  const results = scholarships.filter((scholarship) => {
    const fieldMatches =
      !field ||
      field === "Semua bidang" ||
      scholarship.fields.includes("Terbuka untuk semua jurusan") ||
      scholarship.fields.includes(field) ||
      (field === "Terbuka untuk semua jurusan" &&
        scholarship.fields.includes("Terbuka untuk semua jurusan"));
    if (!fieldMatches) return false;

    if (!query) return true;

    const searchable = normalize(
      [
        scholarship.title,
        scholarship.provider,
        scholarship.description,
        scholarship.level,
        ...scholarship.fields,
        ...scholarship.keywords,
      ].join(" "),
    );
    return normalize(query)
      .split(/\s+/)
      .every((term) => searchable.includes(term));
  });

  return Response.json(
    { items: results, total: results.length },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}

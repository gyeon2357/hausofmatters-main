import { getCollection } from "astro:content";

export type LatestItem = {
 type: "magazine" | "interview";
 id: string;
 href: string;
 title: string;
 date: number;
};

function formatMagazineTitle(id: string): string {
 if (/^w-hom-(\d+)$/.test(id)) return id.replace(/^w-hom-(\d+)$/, "w/HOM #$1");
 if (/^hom-(\d+)$/.test(id)) return id.replace(/^hom-(\d+)$/, "HOM #$1");
 return id.toUpperCase();
}

export async function getLatestMagazine(): Promise<LatestItem | null> {
 const all = await getCollection("magazine");
 if (all.length === 0) return null;
 const latest = all.sort((a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime())[0];
 return {
  type: "magazine",
  id: latest.id,
  href: `/magazine/${latest.data.slug ?? latest.id}`,
  title: latest.data.title ?? formatMagazineTitle(latest.id),
  date: new Date(latest.data.date).getTime(),
 };
}

export async function getLatestInterview(): Promise<LatestItem | null> {
 const all = await getCollection("interview");
 const published = all.filter(i => i.data.published);
 if (published.length === 0) return null;
 const latest = published.sort((a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime())[0];
 return {
  type: "interview",
  id: latest.id,
  href: `/interview/${latest.id}`,
  title: latest.data.artist ?? latest.id,
  date: new Date(latest.data.date).getTime(),
 };
}

export async function getOverallLatest(): Promise<LatestItem | null> {
 const [magazine, interview] = await Promise.all([getLatestMagazine(), getLatestInterview()]);
 if (!magazine) return interview;
 if (!interview) return magazine;
 return interview.date > magazine.date ? interview : magazine;
}

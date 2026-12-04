import { defineCollection, z } from "astro:content";
import { glob, file } from "astro/loaders";
import yaml from "js-yaml";

const magazine = defineCollection({
 loader: glob({ pattern: "**/*.yaml", base: "./src/data/magazine" }),
 schema: z.object({
  title: z.string().optional(),
  slug: z.string().optional(),
  pdfPath: z.string(),
  date: z.coerce.date(),
  category: z.enum(["hom", "w-hom", "special"]).default("hom"),
  image: z.object({
   src: z.string(),
   alt: z.string().optional(),
  }).optional(),
  toc: z.string().optional(),
 }),
});

const albums = defineCollection({
 loader: glob({ pattern: "**/*.mdoc", base: "./src/data/albums" }),
 schema: z.object({
  name: z.string(),
  image: z.object({
   src: z.string(),
   alt: z.string().optional(),
  }).optional(),
  release: z.coerce.date(),
  tracks: z.string(),
  artist: z.string().optional(),
  category: z.enum(["hom", "w-hom"]).default("hom"),
  editor: z.string().optional(),
  recommended: z.boolean().optional(),
  magazine: z.string().optional(),
  relatedAlbums: z.array(z.string()).optional(),
 }),
});

const interview = defineCollection({
 loader: glob({ pattern: "**/*.mdoc", base: "./src/data/interview" }),
 schema: z.object({
  artist: z.string().optional(),
  date: z.coerce.date(),
  published: z.boolean().default(true),
  coverImage: z.object({
   src: z.string(),
   alt: z.string().optional(),
  }).optional(),
 }),
});

const feature = defineCollection({
 loader: glob({ pattern: "**/*.mdoc", base: "./src/data/feature" }),
 schema: z.object({
  artist: z.string().optional(),
  date: z.coerce.date(),
  category: z.string(),
  tags: z.array(z.string()).optional(),
  coverImage: z.object({
   src: z.string(),
   alt: z.string().optional(),
  }).optional(),
  link: z.string().optional(),
  published: z.boolean().default(true),
 }),
});

// Keystatic singletons: the whole yaml file IS the entry's data (no list of
// items), so the file loader's "object with string keys -> one entry per
// key" shape is faked by wrapping the parsed file under a single fixed key.
const home = defineCollection({
 loader: file("src/data/home.yaml", {
  parser: text => ({ home: yaml.load(text) as Record<string, unknown> }),
 }),
 schema: z.object({
  bannerText: z.string().optional(),
  bannerLink: z.string().optional(),
 }),
});

const contact = defineCollection({
 loader: file("src/data/contact.yaml", {
  parser: text => ({ contact: yaml.load(text) as Record<string, unknown> }),
 }),
 schema: z.object({
  introText: z.string().optional(),
  contactIntro: z.string().optional(),
  mail: z.string().optional(),
  instagram: z.string().optional(),
  footerCopyright: z.string().optional(),
  groups: z
   .array(
    z.object({
     label: z.string(),
     members: z.array(
      z.object({
       name: z.string(),
       bio: z.string().optional(),
       image: z.object({
        src: z.string(),
        alt: z.string().optional(),
       }).optional(),
       links: z.array(z.object({ label: z.string(), href: z.string() })).optional(),
       note: z.string().optional(),
      })
     ),
    })
   )
   .optional(),
 }),
});

export const collections = {
 albums,
 magazine,
 interview,
 feature,
 home,
 contact,
};

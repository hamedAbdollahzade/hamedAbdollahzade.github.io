import type {MetadataRoute} from "next";
import {PROJECTS} from "@/data/projects";
import {SERVICES} from "@/data/services";
import {DEVELOPERS} from "@/data/developers";
import {getPosts} from "@/lib/blog";
import {localePath} from "@/lib/locale";
import {AUTHOR_PHOTO, OG_IMAGE, SITE} from "@/lib/site";

export const dynamic = "force-static";

/** One entry per translated page, with hreflang alternates for both languages. */
function bilingual(path: string, priority: number, lastModified: Date, images?: string[]) {
    return {
        url: `${SITE}${localePath("fa", path)}`,
        lastModified,
        priority,
        ...(images && {images}),
        alternates: {languages: {fa: `${SITE}${localePath("fa", path)}`, en: `${SITE}${localePath("en", path)}`}},
    };
}

export default function sitemap(): MetadataRoute.Sitemap {
    const now = new Date();
    const pages = [
        bilingual("/", 1, now, [AUTHOR_PHOTO, OG_IMAGE]),
        ...SERVICES.map((s) => bilingual(`/services/${s.slug}/`, 0.9, now)),
        bilingual("/project-request/advanced/", 0.8, now),
        bilingual("/about/", 0.8, now),
        bilingual("/project-request/", 0.8, now),
        bilingual("/developers/", 0.8, now),
        ...DEVELOPERS.map((d) => bilingual(`/developers/${d.slug}/`, 0.7, now, d.photo ? [`${SITE}/${d.photo}`] : undefined)),
        bilingual("/projects/", 0.9, now),
        bilingual("/lab/", 0.6, now),
        bilingual("/blog/", 0.8, now),
        ...PROJECTS.map((p) => bilingual(`/projects/${p.slug}/`, 0.7, now)),
    ];
    const englishPages = pages.map(entry => ({
        ...entry,
        url: entry.alternates.languages.en,
    }));
    return [
        ...pages,
        ...englishPages,
        ...getPosts().map((p) => ({url: `${SITE}/blog/${p.slug}/`, lastModified: new Date(p.date), priority: 0.7})),
        {url: `${SITE}/resume.html`, lastModified: now, priority: 0.6},
    ];
}

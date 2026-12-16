import type { MetadataRoute } from "next";
import { getCategories, getStates } from "@/lib/taxonomy";
import { getSitemapPlaces } from "@/lib/places";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = SITE_URL;

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/places`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/places?kind=restaurant`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${base}/places?kind=cafe`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${base}/join`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/track`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const categoryPages: MetadataRoute.Sitemap = getCategories({ activeOnly: true }).map((category) => ({
    url: `${base}/places?category=${encodeURIComponent(category.slug)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const statePages: MetadataRoute.Sitemap = getStates().map((state) => ({
    url: `${base}/places?state=${state.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const placePages: MetadataRoute.Sitemap = getSitemapPlaces().map((place) => ({
    url: `${base}/places/${encodeURIComponent(place.slug)}`,
    lastModified: place.updated_at ? new Date(`${place.updated_at.replace(" ", "T")}Z`) : now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...categoryPages, ...statePages, ...placePages];
}

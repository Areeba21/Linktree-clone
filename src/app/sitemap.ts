import { MetadataRoute } from "next";

type User = {
  username: string;
  role: string;
};

const validUsers: User[] = [
  { username: "Erum", role: "Data Analyst" },
  { username: "Tanzeela", role: "Business Development & Grants Management" },
  { username: "John", role: "Software Engineer" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://yourdomain.com"; // change to your actual domain

  // ✅ Public static pages only
  const staticRoutes = [
    "",        // homepage
    "/about",
    "/contact",
  ];

  // ✅ Dynamic user profiles
  const userRoutes = validUsers.map((u) => `/${u.username}`);

  return [...staticRoutes, ...userRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));
}

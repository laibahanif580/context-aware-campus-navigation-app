import { createFileRoute } from "@tanstack/react-router";
import { CampusApp } from "@/components/CampusApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CampusNav | Campus map and route planner" },
      {
        name: "description",
        content:
          "Explore the illustrative Northbridge University campus, find locations, and plan shortest, step-free, covered, or quiet routes.",
      },
      { property: "og:title", content: "CampusNav | Campus map and route planner" },
      {
        property: "og:description",
        content:
          "Explore an illustrative campus map, find buildings and rooms, and plan a route that suits your journey.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CampusApp,
});

import type { MetadataRoute } from "next";

/**
 * Web app manifest. `display: "standalone"` is what removes the browser
 * chrome once the app is added to the home screen, and `start_url` points at
 * the dashboard rather than "/" so a launch lands inside the app.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nosait Business",
    short_name: "Nosait",
    description:
      "Manage clients, projects, subscriptions, contracts, expenses and reports.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f8fafc",
    theme_color: "#ffffff",
    categories: ["business", "productivity", "finance"],
    icons: [
      { src: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
      { src: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
      {
        src: "/icons/icon-maskable.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Clients", url: "/clients" },
      { name: "Projects", url: "/projects" },
      { name: "Transactions", url: "/transactions" },
    ],
  };
}

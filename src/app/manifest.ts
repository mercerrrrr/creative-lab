import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Creative Lab",
    short_name: "Creative Lab",
    description: "A laboratory of algorithmic art and design",
    start_url: "/en",
    display: "standalone",
    background_color: "#f7f4ee",
    theme_color: "#c9401a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

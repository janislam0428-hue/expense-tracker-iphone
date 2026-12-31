import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tally",
    short_name: "Tally",
    description: "Personal expense tracker",
    start_url: "/",
    display: "standalone",
    background_color: "#7a848e",
    theme_color: "#7a848e",
    icons: [
      { src: "/icon-192-v2.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512-v2.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

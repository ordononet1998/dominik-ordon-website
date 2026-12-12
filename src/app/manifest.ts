import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ordononet",
    short_name: "Ordononet",
    description: "Wizytówka combo jazzowego i edycja treści.",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    background_color: "#07090f",
    theme_color: "#07090f",
    lang: "pl",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

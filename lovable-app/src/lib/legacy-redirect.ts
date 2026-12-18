import { notFound, redirect } from "@tanstack/react-router";

const RESERVED_PREFIXES = ["/_", "/@vite/", "/@react-refresh", "/@fs/", "/assets/", "/src/", "/node_modules/"];
const STATIC_ASSET = /\.(?:avif|css|gif|ico|jpe?g|js|json|map|mjs|mp3|mp4|ogg|otf|pdf|png|svg|ttf|txt|wasm|webm|webp|woff2?|xml)$/i;

export function redirectLegacyPath(pathname: string): never {
  const reserved =
    pathname === "/" ||
    pathname === "/robots.txt" ||
    RESERVED_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    STATIC_ASSET.test(pathname);

  // Existing files and framework endpoints are served before this route. This guard also
  // keeps missing assets and the homepage itself out of the legacy redirect.
  if (reserved) throw notFound();

  throw redirect({ to: "/", statusCode: 301, replace: true });
}

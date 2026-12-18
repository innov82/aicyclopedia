# Aicyclopedia Lovable app

This is the Aicyclopedia app built in [Lovable](https://lovable.dev/projects/eb87fc78-5e97-4e6a-8dd5-cd79fd5c915e) and copied into the main `innov82/aicyclopedia` repository.

## Source and deployment

The GitHub repository is the source for deployment. Lovable cannot connect this existing repository to its automatic Git sync, so changes made in the Lovable editor do **not** automatically appear here. Copy and review changes in this folder before deploying.

The previous dependency-free workbench remains at the repository root while the new app is reviewed.

## Development

This is a TanStack Start, React, TypeScript and Tailwind app. With Bun installed:

```sh
cd lovable-app
bun install --frozen-lockfile
bun run dev
bun run test
bun run build
```

The Ad Leak Finder reads CSV files locally in the browser. The workspace stores data in localStorage. The other product pages show their development status.

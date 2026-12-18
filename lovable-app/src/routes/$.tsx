import { createFileRoute } from "@tanstack/react-router";

import { redirectLegacyPath } from "@/lib/legacy-redirect";

export const Route = createFileRoute("/$")({
  beforeLoad: ({ location }) => {
    redirectLegacyPath(location.pathname);
  },
});

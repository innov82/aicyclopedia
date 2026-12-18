// Which product pages carry a hands-on preview. Keyed by product slug; a product whose
// catalogue entry has `preview` text must have a component here (see the test).
import type { ComponentType } from "react";

import { BillDisputePreview } from "./bill-dispute-preview";
import { PermitIntakePreview } from "./permit-intake-preview";
import { PointsBriefPreview } from "./points-brief-preview";
import { QuoteCheckPreview } from "./quote-check-preview";
import { TaxOrganizerPreview } from "./tax-organizer-preview";

export const PREVIEWS: Readonly<Record<string, ComponentType>> = {
  "quote-check": QuoteCheckPreview,
  "bill-dispute-helper": BillDisputePreview,
  taxgpt: TaxOrganizerPreview,
  pointsgpt: PointsBriefPreview,
  "permit-help": PermitIntakePreview,
};

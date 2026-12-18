import { describe, expect, it } from "vitest";

import { PREVIEWS } from "@/components/previews";
import { EXAMPLE_TASKS, WORKFLOWS, searchWorkflows, workflowAction } from "@/lib/workflows";

const top = (query: string) => searchWorkflows(query)[0]?.workflow.slug;

describe("task search", () => {
  it("ranks the right workflow first for each example task", () => {
    expect(EXAMPLE_TASKS.map(top)).toEqual(["pointsgpt", "taxgpt", "permit-help", "ad-leak-finder"]);
  });

  it("matches synonyms that aren't in the workflow text", () => {
    expect(top("adwords budget")).toBe("ad-leak-finder");
    expect(top("airfare to tokyo")).toBe("pointsgpt");
    expect(top("contest a hospital charge")).toBe("bill-dispute-helper");
    expect(top("do I need a licence for a fence")).toBe("permit-help");
  });

  it("returns nothing for jobs outside the catalogue or empty input", () => {
    expect(searchWorkflows("write a wedding speech")).toEqual([]);
    expect(searchWorkflows("   ")).toEqual([]);
    expect(searchWorkflows("help me with the")).toEqual([]);
  });

  it("has a preview screen for exactly the products the catalogue says have one", () => {
    const withPreview = WORKFLOWS.filter((w) => w.preview !== null).map((w) => w.slug).sort();
    expect(withPreview).toEqual(Object.keys(PREVIEWS).sort());
    expect(withPreview).toContain("quote-check");
    expect(withPreview).toContain("bill-dispute-helper");
    // Ad Leak Finder's tool stays off its public page.
    expect(withPreview).not.toContain("ad-leak-finder");
    expect(WORKFLOWS.map((w) => workflowAction(w))).toEqual(
      WORKFLOWS.map((w) => (w.preview ? "Try the preview" : "See the plan")),
    );
  });

  it("marks every product, Ad Leak Finder included, as in development", () => {
    expect(WORKFLOWS.map((w) => w.status)).toEqual(WORKFLOWS.map(() => "in-development"));
    expect(WORKFLOWS.map((w) => w.slug)).toContain("ad-leak-finder");
  });
});

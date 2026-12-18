import { toast } from "sonner";

import { saveTask } from "@/lib/workspace-store";

/** Save a task to this browser's Workspace and tell the visitor what happened. */
export function saveTaskWithToast(text: string, note = ""): boolean {
  const result = saveTask(text, note);
  if (result === "saved") {
    toast.success("Saved to your Workspace", { description: "Stored in this browser only." });
    return true;
  }
  if (result === "duplicate") toast.info("That task is already in your Workspace.");
  else if (result === "empty") toast.error("Type a task first.");
  else toast.error("Couldn't save — this browser is blocking local storage.");
  return false;
}

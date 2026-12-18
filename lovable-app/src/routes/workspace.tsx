import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { ArrowRight, HardDrive, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageIntro } from "@/components/page-intro";
import { saveTaskWithToast } from "@/components/save-task";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { searchWorkflows } from "@/lib/workflows";
import {
  MAX_NOTE_LENGTH,
  MAX_TASK_LENGTH,
  clearTasks,
  deleteTask,
  useSavedTasks,
  type SavedTask,
} from "@/lib/workspace-store";

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "Your Workspace — Aicyclopedia" },
      {
        name: "description",
        content:
          "Save the jobs you want to get done and come back to them. Your Aicyclopedia Workspace is stored only in this browser: no account, no sync.",
      },
      { property: "og:title", content: "Your Workspace — Aicyclopedia" },
      {
        property: "og:description",
        content: "A private list of your tasks, kept in your own browser.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/workspace" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/workspace" }],
  }),
  component: Workspace,
});

function Workspace() {
  const hydrated = useHydrated();
  const tasks = useSavedTasks();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (saveTaskWithToast(text, note)) {
      setText("");
      setNote("");
    }
  };

  return (
    <>
      <PageIntro eyebrow="Workspace" title="Your jobs, kept on this device">
        Save a task or a short brief and come back to it. Nothing here needs an account.
      </PageIntro>

      <div className="shell grid gap-14 pt-12 sm:pt-16 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-8">
          <form onSubmit={onSubmit} className="space-y-5">
            <h2 className="text-2xl font-semibold">Save a task</h2>
            <div className="space-y-2">
              <Label htmlFor="task-text">Task or brief</Label>
              <Textarea
                id="task-text"
                value={text}
                onChange={(event) => setText(event.target.value)}
                required
                maxLength={MAX_TASK_LENGTH}
                rows={3}
                placeholder="e.g. Find out if my deck needs a permit"
                className="bg-card text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-note">Note (optional)</Label>
              <Input
                id="task-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={MAX_NOTE_LENGTH}
                placeholder="Anything you want to remember"
                className="bg-card text-base"
              />
            </div>
            <Button type="submit" className="w-full font-semibold">
              Save in this browser
            </Button>
          </form>

          <section aria-labelledby="storage" className="rounded-2xl bg-secondary p-6">
            <h2 id="storage" className="flex items-center gap-2 text-lg font-semibold">
              <HardDrive aria-hidden="true" className="size-5 text-primary" />
              Where this is stored
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
              <li>In this browser's local storage, on this device only.</li>
              <li>Not sent to Aicyclopedia or anyone else. We can't see it.</li>
              <li>No account and no sync: it won't appear in another browser or device.</li>
              <li>Clearing your browsing data, or using a private window, removes it.</li>
            </ul>
          </section>
        </div>

        <section aria-labelledby="saved" className="min-w-0">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <h2 id="saved" className="text-2xl font-semibold">
              Saved tasks{hydrated && tasks.length > 0 ? ` (${tasks.length})` : ""}
            </h2>
            {hydrated && tasks.length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Trash2 aria-hidden="true" />
                    Clear all
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete all saved tasks?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes {tasks.length === 1 ? "your saved task" : `all ${tasks.length} saved tasks`} from
                      this browser. There's no copy anywhere else, so it can't be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep them</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        clearTasks();
                        toast.success("Workspace cleared.");
                      }}
                    >
                      Delete all
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>

          {!hydrated ? (
            <p className="mt-6 text-muted-foreground">Checking this browser for saved tasks…</p>
          ) : tasks.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-input p-6 sm:p-10">
              <p className="text-xl font-semibold">Nothing saved in this browser yet.</p>
              <p className="mt-2 text-muted-foreground">
                Add a task on this page, or search the products on the home page and choose “Save to
                Workspace”.
              </p>
              <Link
                to="/"
                className="mt-5 inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
              >
                Describe a job <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          ) : (
            <ul className="mt-6">
              {tasks.map((task) => (
                <SavedTaskItem key={task.id} task={task} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function SavedTaskItem({ task }: { task: SavedTask }) {
  const best = searchWorkflows(task.text)[0];
  const saved = new Date(task.savedAt);
  return (
    <li className="border-t py-6 last:border-b">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4">
        <div className="min-w-0">
          <p className="font-display text-xl font-semibold tracking-tight wrap-break-word sm:text-2xl">
            {task.text}
          </p>
          {task.note !== "" && <p className="mt-2 text-muted-foreground wrap-break-word">{task.note}</p>}
          <p className="eyebrow mt-3 text-muted-foreground">
            Saved{" "}
            <time dateTime={task.savedAt}>
              {saved.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
            </time>
            {best ? ` · Closest product in development: ${best.workflow.name}` : " · No matching product"}
          </p>
          <Link
            to="/"
            search={{ q: task.text }}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Search products for this <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete “${task.text}”`}
          onClick={() => {
            deleteTask(task.id);
            toast.success("Task deleted.");
          }}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}

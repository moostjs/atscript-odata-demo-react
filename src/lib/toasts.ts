// The outcome of every save and action, in the service's words where it sent some. A list outside React, so that any
// code can add to it; <Toasts> shows it.
import { ClientError, VersionMismatchError, type TDbActionTargetSummary } from "@atscript/db-client";
import type { ActionResult, TTableActionInfo } from "@atscript/react-table";
import { useSyncExternalStore } from "react";

type Tone = "good" | "bad";
interface Toast {
  id: number;
  tone: Tone;
  title: string;
  message: string;
}

let toasts: readonly Toast[] = [];
let lastId = 0;
let notify = () => {};

function change(next: readonly Toast[]) {
  toasts = next;
  notify();
}

export function toast(tone: Tone, title: string, message = ""): void {
  change([...toasts, { id: ++lastId, tone, title, message }]);
}

export function dismissToast(id: number): void {
  change(toasts.filter((shown) => shown.id !== id));
}

export function useToasts(): readonly Toast[] {
  return useSyncExternalStore(
    (listener) => {
      notify = listener;
      return () => (notify = () => {});
    },
    () => toasts,
  );
}

/** An error's message, with the messages by row or field that the service sent with it. */
export function errorText(error: unknown): string {
  if (error instanceof VersionMismatchError)
    return "Changed by someone else in the meantime. Look at it and try again.";
  const details = error instanceof ClientError ? error.errors.map((entry) => entry.message) : [];
  return [...new Set([error instanceof Error ? error.message : String(error), ...details])].join(" · ");
}

/** What an action on rows answers: which of them ran, and what a function returned. */
type Outcome = Partial<TDbActionTargetSummary> & { value?: unknown };

/** An action of a table has run (`onAction`): what the service said, and the rows it skipped or refused.
 *  https://ui.atscript.dev/tables/actions#the-action-emit */
export function actionToast(action: TTableActionInfo, result: ActionResult): void {
  const label = action.label ?? action.name;
  if (!result.ok) {
    if (!action.inputForm) toast("bad", `${label} failed`, errorText(result.error)); // a form shows its own errors
  } else if (result.kind === "backend") {
    const { matched = 1, processed, failed = [], skipped = [], value } = result.data as Outcome;
    const several = matched > 1;
    const values = [value].flat().filter((one) => typeof one === "string" || typeof one === "number");
    const refused = [...failed, ...skipped].map(
      ({ id, reason }) => `${Object.values(id).join("/")}: ${reason ?? "not available"}`,
    );
    const lines = several ? refused : [result.message ?? values.join(), ...refused];
    toast(
      failed.length ? "bad" : "good",
      several ? `${label}: ${processed} of ${matched} done` : label,
      lines.join("\n"),
    );
  }
}

import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";

/** Runs a save, reloads the data and reports the outcome. */
export function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function run(job: () => Promise<unknown>, done = "Сохранено") {
    setBusy(true);
    try {
      await job();
      await router.invalidate({ sync: true });
      toast.success(done);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      toast.error(message === "Unauthorized" ? "Сессия истекла, войди снова." : message || "Ошибка");
      await router.invalidate({ sync: true });
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, run };
}

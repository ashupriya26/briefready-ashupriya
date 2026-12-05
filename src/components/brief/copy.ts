import { toast } from "sonner";

export async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  } catch {
    toast.error("Couldn't copy — your browser blocked clipboard access.");
  }
}

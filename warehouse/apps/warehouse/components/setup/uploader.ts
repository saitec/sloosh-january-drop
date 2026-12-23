import { mimeOf, importFolder } from "@/components/settings/logic";
import { checkReviews, cutName } from "@/components/upload/upload";
import { completeUpload, putUpload, startUpload } from "@/lib/api";
import type { Workspace } from "@/lib/contract";
import { runLimited } from "./setup-logic";

/** Files that upload at once. */
export const UPLOAD_LANES = 3;

export interface UploadResult {
  ok: number;
  failed: unknown[];
  /** Names of the files left out because they are empty (the service refuses 0 bytes). */
  empty: string[];
}

/**
 * The set-up uploader: each file into the wall folder that fits it (start, PUT to storage,
 * complete), three at a time. A file that fails does not stop the others. Names are cut to
 * what the service takes, and a CSV or JSON with an email address in it never leaves the page,
 * as with the drop uploader.
 */
export async function uploadFiles(
  ws: string,
  files: readonly File[],
  wall: Workspace["wall"],
): Promise<UploadResult> {
  const empty = files.filter((f) => f.size === 0).map((f) => f.name);
  const real = files.filter((f) => f.size > 0);
  const res = await runLimited(real, UPLOAD_LANES, async (file) => {
    await checkReviews(file);
    const ticket = await startUpload(ws, {
      folderId: importFolder(file, wall),
      mimeType: mimeOf(file),
      bytes: file.size,
      fileName: cutName(file.name, 255),
      title: cutName(file.name, 200),
    });
    await putUpload(ticket, file);
    await completeUpload(ws, ticket.uploadId);
  });
  return { ...res, empty };
}

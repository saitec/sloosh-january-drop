"use client";

// The page's one file picker: input#file in the root layout (app.js:1858 "pick"). DropOverlay
// listens to it and files what is chosen the way a drop is filed.

export const FILE_INPUT_ID = "file";

/** Opens the file picker ("Add files" on the wall and in a folder). */
export function pickFiles(): void {
  const el = document.getElementById(FILE_INPUT_ID);
  if (el instanceof HTMLInputElement) el.click();
}

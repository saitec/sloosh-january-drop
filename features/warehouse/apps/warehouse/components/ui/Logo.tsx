import type { ReactElement } from "react";

/**
 * "Sloosh" with "Warehouse" under its arch, in the same letters. The letters take their colour
 * from the page (warehouse.css, .logo); the eyes stay as they are. Both files are drawn by
 * lockup.py from the Sloosh wordmark.
 */
export function Logo(): ReactElement {
  return (
    <span className="logo" role="img" aria-label="Sloosh Warehouse">
      <i />
    </span>
  );
}

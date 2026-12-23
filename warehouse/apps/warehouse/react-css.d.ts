// The prototype's inline styles set CSS custom properties (--h on a wave bar, --c and --cd on a
// glitter cell, --i on an icon path). React passes them through; this lets a style object name them.
import "react";

declare module "react" {
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined;
  }
}

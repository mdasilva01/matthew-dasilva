import type { ComponentProps, ReactNode } from "react";
import { CrosswordPage } from "./CrosswordPage";
import { PageBoard, type Block } from "./PageBoard";

/** Every page but the title page: its blocks of paper, on the crossword you came from. */
export function BoardPage(props: ComponentProps<typeof PageBoard>) {
  return (
    <CrosswordPage isInner>
      <PageBoard {...props} />
    </CrosswordPage>
  );
}

/** A section's name, on a strip one square high above its blocks. */
export function strip(title: string, side: Block["side"]): Block {
  return { key: title, side, rows: 1, content: <h2 className="paper-strip grid-letters">{title}</h2> };
}

/** One thing on a sheet of paper: a small label, its name, a line about it. */
export function Entry({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <article className="paper">
      <p className="label">{label}</p>
      <h3>{title}</h3>
      {children}
    </article>
  );
}

/** A line in the middle of a sheet of its own, in red pen if `isHand`. */
export function Note({ isHand = false, children }: { isHand?: boolean; children: string }) {
  return (
    <div className="paper is-centered">
      <p className={isHand ? "hand" : undefined}>{children}</p>
    </div>
  );
}

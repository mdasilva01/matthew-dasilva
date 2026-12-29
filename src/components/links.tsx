import { contact } from "@/lib/content";

/** A link out of the site, underlined in red pen, which opens in a new tab. */
export function OutLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="label pen-underline">
      {label} ↗
    </a>
  );
}

/** Email and the rest: under the clues, or in the footer of a page without them. */
export function ContactLinks({ className }: { className: string }) {
  return (
    <nav className={className} aria-label="Contact">
      {contact.map(({ label, href, curve }) => (
        <a key={label} href={href} data-curve={curve} className="label">
          {label}
        </a>
      ))}
    </nav>
  );
}

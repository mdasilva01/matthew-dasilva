import { ContactLinks } from "./links";
import { everywhere } from "@/lib/content";

export function Footer() {
  return (
    <footer className="site-footer">
      <ContactLinks className="site-footer-links" />
      <p className="label">{everywhere.footer}</p>
    </footer>
  );
}

import { contact, everywhere } from "@/lib/content";

export function Footer() {
  return (
    <footer className="site-footer">
      <nav aria-label="Contact" className="site-footer-links">
        {contact.map((item) => (
          <a key={item.label} href={item.href} className="label">
            {item.label}
          </a>
        ))}
      </nav>
      <p className="label">{everywhere.footer}</p>
    </footer>
  );
}

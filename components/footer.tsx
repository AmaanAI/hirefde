import Link from "next/link";
export function Footer() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@hirefde.online";
  const privacy = process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "privacy@hirefde.online";
  return <footer className="site-footer"><div className="container footer-inner"><div><strong>hirefde.</strong><p>Talent should be discoverable. Opportunity should be open.</p></div><div className="footer-links"><Link href="/methodology">Methodology</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><a href={`mailto:${contact}`}>Contact</a><a href={`mailto:${privacy}`}>Privacy requests</a></div><small>Open discovery. Direct connection. No paid rankings.</small></div></footer>;
}

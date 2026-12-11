import Link from "next/link";
import { Brand } from "@/components/brand";

export function Header() {
  return <header className="site-header"><div className="container nav-wrap"><Brand /><nav aria-label="Main navigation"><Link href="/candidates">Talent</Link><Link href="/jobs">Jobs</Link><Link href="/methodology">How it works</Link><a href="https://github.com/AmaanAI/hirefde" target="_blank" rel="noreferrer">Open source ↗</a></nav><Link className="button button-small" href="/upload">Add your profile</Link></div></header>;
}

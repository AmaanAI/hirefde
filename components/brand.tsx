import Link from "next/link";

export function Brand() {
  return <Link href="/" className="brand" aria-label="Hirefde home"><span className="brand-mark">h</span><span>hirefde<span className="brand-dot">.</span></span></Link>;
}

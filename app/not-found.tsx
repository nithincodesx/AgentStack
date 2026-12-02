import Link from "next/link";

export default function NotFound() {
  return <div className="page-wrap"><div className="empty-state" style={{ marginTop: 70 }}><h2>Listing not found</h2><p>This listing may have moved or been removed.</p><Link className="button button-primary" href="/browse">Return to directory</Link></div></div>;
}

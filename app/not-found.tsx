import Link from "next/link";
export default function NotFound() { return <main className="not-found"><span className="eyebrow">404 / route not found</span><h1>Nothing running here.</h1><p>The page may have moved. Head back to the portfolio.</p><Link className="button button-primary" href="/">Return home ↗</Link></main>; }

import Portfolio from "@/components/portfolio";
import { readPortfolioContent } from "@/lib/portfolio-content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await readPortfolioContent();
  return <Portfolio projects={content.projects} skills={content.skills} />;
}

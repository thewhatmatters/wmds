// @thewhatmatters/wmds@0.11.15 · Pattern — header band table card
// Storybook: Components/Card/Card → Pattern — header band table card (?path=/story/components-card-card--band-table-card)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Card, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@thewhatmatters/wmds";

export type RankedPost = {
  id: string;
  title: string;
  posted: Date;
  reach: number;
  saves: number;
  shares: number;
};

const count = new Intl.NumberFormat("en-US");
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function TopPostsCard({ posts, total, range }: { posts: RankedPost[]; total: number; range: string }) {
  return (
    <Card variant="band">
      <Card.Header
        title="Posts that did the work"
        info={`${range}. The ${total} posts with the most reach, ranked by reach.`}
      />
      <Card.Inset padding="none" className="@container">
        <Table aria-label="Posts that did the work" inset className="scroll-fade-x [--scroll-fade-size:min(12%,40px,calc(31.25vw-80px))]">
          <TableHeader tone="muted">
            <TableRow>
              <TableHead>Post</TableHead>
              <TableHead className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)] md:w-30">Posted</TableHead>
              <TableHead align="end" className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)] md:w-27.5">Reach</TableHead>
              <TableHead align="end" className="md:w-27.5">Saves</TableHead>
              <TableHead align="end" className="md:w-27.5">Shares</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell>
                  <span className="line-clamp-3 max-w-[calc(55vw-4rem)] @max-[19rem]:text-wrap md:line-clamp-none md:max-w-none">{post.title}</span>
                </TableCell>
                <TableCell className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)]">{day.format(post.posted)}</TableCell>
                <TableCell align="end" className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)]">{count.format(post.reach)}</TableCell>
                <TableCell align="end">{count.format(post.saves)}</TableCell>
                <TableCell align="end">{count.format(post.shares)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card.Inset>
    </Card>
  );
}

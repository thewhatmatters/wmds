// @thewhatmatters/wmds@0.8.4 · Pattern — header band table card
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

export function TopPostsCard({ posts, total }: { posts: RankedPost[]; total: number }) {
  return (
    <Card variant="band">
      <Card.Header
        title="Posts that did the work"
        info="The posts with the most reach in this range."
        aside={`${total} posts · ranked by reach`}
      />
      <Card.Inset padding="none">
        <Table aria-label="Posts that did the work" inset>
          <TableHeader tone="muted">
            <TableRow>
              <TableHead>Post</TableHead>
              <TableHead className="w-30">Posted</TableHead>
              <TableHead align="end" className="w-27.5">Reach</TableHead>
              <TableHead align="end" className="w-27.5">Saves</TableHead>
              <TableHead align="end" className="w-27.5">Shares</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell>{post.title}</TableCell>
                <TableCell>{day.format(post.posted)}</TableCell>
                <TableCell align="end">{count.format(post.reach)}</TableCell>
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

/** @vitest-environment happy-dom */
import { createElement as h, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../atoms/Table/Table";
import {
  tableHeaderClasses,
  tableHeaderMutedClasses,
  tableInsetClasses,
} from "../../atoms/Table/tableStyles";
import { Card } from "./Card";
import {
  cardBandClasses,
  cardGroupBandClasses,
  cardGroupClasses,
  cardGroupItemClasses,
  cardGroupResolveColumns,
  cardInsetClasses,
  cardInsetPaddingClasses,
  cardLayoutVariantClasses,
  cardVariantClasses,
  cardVariants,
} from "./cardStyles";

function html(node: ReactElement) {
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(node);
  return container;
}

describe("Card variant band", () => {
  it("keeps every existing variant's classes and adds band, then floating", () => {
    expect(cardVariants).toEqual([
      "surface",
      "outlined",
      "muted",
      "ghost",
      "glass",
      "dashed",
      "band",
      "floating",
    ]);
    expect(cardVariantClasses.surface).toBe("bg-surface");
    expect(cardLayoutVariantClasses.surface).toBe(
      "bg-surface shadow-soft-card",
    );
    expect(cardLayoutVariantClasses.band).toBe(cardBandClasses);
  });

  it("draws the band shell: muted fill, emphasized hairline, band radius, no layout padding", () => {
    const root = html(
      h(Card, {
        variant: "band",
        children: [
          h(Card.Header, { key: "h", title: "Reach per day" }),
          h(Card.Inset, { key: "i" }, "Plot"),
        ],
      }),
    ).firstElementChild as HTMLElement;
    expect(root.className).toContain("bg-muted-surface");
    expect(root.className).toContain("border-border-emphasized");
    expect(root.className).toContain("rounded-[var(--radius-card-band)]");
    expect(root.className).not.toContain("pt-4");
    expect(root.className).not.toContain("shadow-soft-card");
  });

  it("renders title, info, meta, aside and end in the band", () => {
    const root = html(
      h(Card, {
        variant: "band",
        children: h(Card.Header, {
          title: "Reach per day",
          info: "Accounts reached each day.",
          meta: "Nov 22 to Dec 21",
          aside: "Legend",
          end: h("button", { type: "button" }, "Switch"),
        }),
      }),
    );
    const header = root.querySelector("[data-card-band-header]")!;
    expect(header.querySelector("h3")?.textContent).toBe("Reach per day");
    expect(
      header.querySelector("button[aria-label='About Reach per day']"),
    ).not.toBeNull();
    expect(header.textContent).toContain("Nov 22 to Dec 21");
    expect(header.textContent).toContain("Legend");
    expect(header.textContent).toContain("Switch");
  });

  it("takes titleAs and infoLabel, and leaves the info button out without info", () => {
    const withInfo = html(
      h(Card, {
        variant: "band",
        children: h(Card.Header, {
          title: "Posts",
          titleAs: "h2",
          info: "Ranked by reach.",
          infoLabel: "How posts are ranked",
        }),
      }),
    );
    expect(withInfo.querySelector("h2")?.textContent).toBe("Posts");
    expect(
      withInfo.querySelector("button[aria-label='How posts are ranked']"),
    ).not.toBeNull();
    const without = html(
      h(Card, {
        variant: "band",
        children: h(Card.Header, { title: "Posts" }),
      }),
    );
    expect(without.querySelector("button")).toBeNull();
  });

  it("renders a header without the new props exactly as before", () => {
    const before = html(
      h(Card, {
        children: h(Card.Header, {
          start: h("h2", null, "Title"),
          end: h("span", null, "End"),
        }),
      }),
    );
    const header = before.querySelector("header")!;
    expect(header.hasAttribute("data-card-band-header")).toBe(false);
    expect(header.children).toHaveLength(2);
  });
});

describe("Card.Inset", () => {
  it("is the surface panel 6px inside the card, padded md by default", () => {
    const md = html(h(Card.Inset, null, "Plot"))
      .firstElementChild as HTMLElement;
    expect(md.className).toContain(cardInsetClasses.split(" ")[0]);
    expect(md.className).toContain("rounded-[var(--radius-card-inset)]");
    expect(md.className).toContain(cardInsetPaddingClasses.md);
    const none = html(h(Card.Inset, { padding: "none" }, "Table"))
      .firstElementChild as HTMLElement;
    expect(none.getAttribute("data-card-inset")).toBe("none");
    expect(none.className).not.toContain("pt-5");
  });
});

describe("Table tone and inset", () => {
  it("keeps the default header and adds the muted row and inset columns only when asked", () => {
    const table = (props: { tone?: "default" | "muted"; inset?: boolean }) =>
      html(
        h(Table, {
          "aria-label": "Rows",
          inset: props.inset,
          children: [
            h(
              TableHeader,
              { key: "h", tone: props.tone },
              h(TableRow, null, h(TableHead, null, "Name")),
            ),
            h(
              TableBody,
              { key: "b" },
              h(TableRow, null, h(TableCell, null, "One")),
            ),
          ],
        }),
      );
    const plain = table({});
    expect(plain.querySelector("thead")?.className).toBe(tableHeaderClasses);
    expect(plain.querySelector("table")?.className).not.toContain(
      tableInsetClasses,
    );
    const muted = table({ tone: "muted", inset: true });
    expect(muted.querySelector("thead")?.className).toContain(
      tableHeaderMutedClasses,
    );
    expect(muted.querySelector("table")?.className).toContain(
      tableInsetClasses,
    );
  });
});

describe("Card.Group", () => {
  const band = (key: string) =>
    h(Card, {
      key,
      variant: "band",
      children: [
        h(Card.Header, { key: "h", title: key }),
        h(Card.Inset, { key: "i" }, "Panel"),
      ],
    });

  it("resolves columns per breakpoint, each left out taking the one below", () => {
    expect(cardGroupResolveColumns()).toEqual({ base: 1, md: 2, lg: 3, xl: 3 });
    expect(cardGroupResolveColumns(2)).toEqual({
      base: 2,
      md: 2,
      lg: 2,
      xl: 2,
    });
    expect(cardGroupResolveColumns({ base: 1, lg: 4 })).toEqual({
      base: 1,
      md: 1,
      lg: 4,
      xl: 4,
    });
    expect(cardGroupResolveColumns({ base: 0, md: 2.6 })).toEqual({
      base: 1,
      md: 3,
      lg: 3,
      xl: 3,
    });
  });

  it("makes each band card a two-row subgrid and every other card span both rows", () => {
    const root = html(
      h(Card.Group, {
        columns: { base: 1, md: 2 },
        children: [
          band("A"),
          h(Card, { key: "plain", padding: "md", children: "Plain" }),
        ],
      }),
    );
    const group = root.querySelector<HTMLElement>("[data-card-group]")!;
    expect(group.className).toContain(cardGroupClasses);
    expect(group.style.getPropertyValue("--card-group-cols")).toBe("1");
    expect(group.style.getPropertyValue("--card-group-cols-md")).toBe("2");
    const [bandCard, plain] = [...group.children] as HTMLElement[];
    expect(bandCard.className).toContain(cardGroupBandClasses);
    expect(bandCard.className).not.toContain("flex-col");
    expect(plain.className).toContain(cardGroupItemClasses);
    expect(plain.className).toContain("flex-col");
  });

  it("leaves a card outside a group, and a card nested inside a grouped card, as before", () => {
    const alone = html(band("A")).firstElementChild!;
    expect(alone.className).not.toContain("subgrid");
    const nested = html(
      h(Card.Group, {
        children: h(Card, {
          variant: "band",
          children: [
            h(Card.Header, { key: "h", title: "Outer" }),
            h(Card.Inset, { key: "i" }, band("Inner")),
          ],
        }),
      }),
    );
    const cards = nested.querySelectorAll("[data-variant='band']");
    expect(cards[0].className).toContain("subgrid");
    expect(cards[1].className).not.toContain("subgrid");
  });
});

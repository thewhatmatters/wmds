import path from "node:path";
import { build, type Rolldown } from "vite";
import { expect, it } from "vitest";

/**
 * Storybook builds with Rolldown's `strictExecutionOrder`. Rolldown 1.2.5 left Motion's `Reorder.Group` and
 * `Reorder.Item` undefined there when `motion` is imported beside them, so every ReorderList story stopped with React error 130 in the published
 * Storybook and nowhere else.
 */
it("a strictExecutionOrder build keeps Motion's Reorder parts (ReorderList)", async () => {
  const entry = "\0reorder-entry";
  const result = (await build({
    configFile: false,
    logLevel: "silent",
    root: path.resolve(import.meta.dirname, "../.."),
    plugins: [
      {
        name: "reorder-entry",
        resolveId: (id) => (id.endsWith("reorder-entry") ? entry : null),
        load: (id) =>
          id === entry
            ? 'import { Reorder, motion } from "motion/react"; export { motion }; export const parts = () => [typeof Reorder.Group, typeof Reorder.Item];'
            : null,
      },
    ],
    build: {
      write: false,
      minify: false,
      lib: { entry: "reorder-entry", formats: ["es"], fileName: "entry" },
      rolldownOptions: { output: { strictExecutionOrder: true } },
    },
  })) as Rolldown.RolldownOutput[];
  const code = result[0]!.output[0].code;
  const built = (await import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`)) as {
    parts: () => string[];
  };
  expect(built.parts()).toEqual(["object", "object"]);
}, 30_000);

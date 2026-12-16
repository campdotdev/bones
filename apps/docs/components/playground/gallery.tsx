import { DocsTitle, DocsDescription } from "fumadocs-ui/layouts/docs/page";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, ListFilter } from "lucide-react";
import { groups, type Example } from "@/lib/catalog";
import type { State } from "@/examples/shared";
import { Sample, StateControl } from "./preview";

export function Gallery({
  examples,
  group,
  setGroup,
  state,
  setState,
  clearFilters,
}: {
  examples: Example[];
  group: string;
  setGroup: (group: string) => void;
  state: State;
  setState: (state: State) => void;
  clearFilters: () => void;
}) {
  const visible = examples.filter((item) => group === "All" || item.group === group);
  return (
    <>
      <div className="heading">
        <div>
          <DocsTitle>Gallery</DocsTitle>
          <DocsDescription className="mb-0 mt-3 text-pretty">
            Change the loading state for all examples. Select an example’s title to compare layouts
            and see the code.
          </DocsDescription>
        </div>
      </div>
      <div className="gallery-tools between">
        <label className="animation-picker">
          <ListFilter size={16} />
          {group === "All" ? "All categories" : group}
          <ChevronDown size={14} />
          <select
            aria-label="Gallery category"
            value={group}
            onChange={(event) => setGroup(event.target.value)}
          >
            <option value="All">All categories</option>
            {groups.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <StateControl label="Gallery state" state={state} change={setState} />
      </div>
      <div className="gallery-grid">
        {visible.map((example) => (
          <section className="gallery-item" key={example.id}>
            <h2>
              <Link prefetch={false} href={"/playground/" + example.id} className="row">
                <example.icon size={17} />
                {example.name}
                <ArrowUpRight size={16} />
              </Link>
            </h2>
            <div className="stage">
              <div className="frame">
                <Sample example={example} state={state} retry={() => setState("Loading")} />
              </div>
            </div>
          </section>
        ))}
      </div>
      {!visible.length && (
        <p className="muted py-6">
          No examples match these filters.{" "}
          <button className="underline" onClick={clearFilters}>
            Clear filters
          </button>
        </p>
      )}
    </>
  );
}

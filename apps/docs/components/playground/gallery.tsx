import { DocsTitle, DocsDescription } from "fumadocs-ui/layouts/docs/page";
import Link from "next/link";
import { ArrowUpRightIcon, ListFilterIcon } from "hairline-icons";
import { useSyncExternalStore, type ReactNode } from "react";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { groups, type Example } from "@/lib/catalog";
import { fitThumbnail } from "@/lib/thumbnail";
import { Sample } from "./preview";
import { usePlayground } from "./layout";

const noopSubscribe = () => () => {};

function Thumbnail({ example, loading }: { example: Example; loading: boolean }) {
  return (
    <div className="stage" inert>
      {/* The inline observer may have set the scale before hydration. */}
      <div className="frame" ref={fitThumbnail} suppressHydrationWarning>
        <Sample example={example} state={loading ? "Loading" : "Loaded"} />
      </div>
    </div>
  );
}

export function Gallery({ children }: { children: ReactNode }) {
  const { visible, group, setGroup, showSkeletons, setShowSkeletons, clearFilters } =
    usePlayground();
  // Only a document load needs skeletons. Client navigation already has the examples.
  const hydrating = useSyncExternalStore(
    noopSubscribe,
    () => false,
    () => true,
  );
  return (
    <>
      <div className="heading">
        <div>
          <DocsTitle className="font-display">Gallery</DocsTitle>
          <DocsDescription className="mb-0 mt-3 text-pretty">
            Choose an example to replay its loading sequence and explore the code.
          </DocsDescription>
        </div>
      </div>
      <div className="gallery-tools between">
        <Select
          className="animation-picker"
          label="Gallery category"
          value={group}
          onValueChange={setGroup}
          options={["All", ...groups]}
          format={(key) => (key === "All" ? "All categories" : key)}
          icon={<ListFilterIcon size={16} />}
        />
        <label className="row">
          Show skeletons
          <Switch checked={showSkeletons} onCheckedChange={setShowSkeletons} />
        </label>
      </div>
      <div className="gallery-grid">
        {visible.map((example) => (
          <section className="gallery-item" key={example.id}>
            <Thumbnail example={example} loading={hydrating || showSkeletons} />
            <h2>
              <Link prefetch={false} href={"/playground/" + example.id} className="row">
                {example.name}
                <ArrowUpRightIcon size={16} />
              </Link>
            </h2>
            <p className="muted">{example.note}</p>
          </section>
        ))}
      </div>
      {hydrating && children}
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

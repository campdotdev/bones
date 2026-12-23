import { DocsTitle, DocsDescription } from "fumadocs-ui/layouts/docs/page";
import Link from "next/link";
import { ArrowUpRight, ListFilter } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { groups, type Example } from "@/lib/catalog";
import { Sample } from "./preview";
import { usePlayground } from "./layout";

// Keep the sample at a predictable layout width. Only its thumbnail scales.
function Thumbnail({ example, loading }: { example: Example; loading: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const content = frame.current!;
    const stage = content.parentElement!;
    function fit() {
      content.style.scale = String(
        Math.min(
          (stage.clientWidth - 32) / content.offsetWidth,
          (stage.clientHeight - 32) / content.offsetHeight,
          1,
        ),
      );
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(content);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="stage" inert>
      <div className="frame" ref={frame}>
        <Sample example={example} state={loading ? "Loading" : "Loaded"} />
      </div>
    </div>
  );
}

export function Gallery() {
  const { matches, group, setGroup, showSkeletons, setShowSkeletons, clearFilters } =
    usePlayground();
  const visible = matches.filter((item) => group === "All" || item.group === group);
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
          icon={<ListFilter size={16} />}
        />
        <label className="row">
          Show skeletons
          <Switch checked={showSkeletons} onCheckedChange={setShowSkeletons} />
        </label>
      </div>
      <div className="gallery-grid">
        {visible.map((example) => (
          <section className="gallery-item" key={example.id}>
            <Thumbnail example={example} loading={showSkeletons} />
            <h2>
              <Link prefetch={false} href={"/playground/" + example.id} className="row">
                {example.name}
                <ArrowUpRight size={16} />
              </Link>
            </h2>
            <p className="muted">{example.note}</p>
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

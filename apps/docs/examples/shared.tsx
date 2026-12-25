import { useEffect, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const states = ["Loading", "Partial", "Loaded", "Refreshing", "Empty", "Error"] as const;
export type State = (typeof states)[number];
export type Person = { id: string; name: string };

// The parent request can finish before the browser has decoded the image.
// Until a URL exists the empty box belongs to the surrounding region.
function usePhoto(id?: string) {
  const src = id && `/photos/${id}.webp`;
  const [result, setResult] = useState<{ src: string; failed: boolean }>();
  useEffect(() => {
    if (!src) {
      setResult(undefined);
      return;
    }
    let current = true;
    const image = new Image();
    image.src = src;
    const finish = (failed: boolean) => {
      if (current) setResult({ src, failed });
    };
    image.decode().then(
      () => finish(false),
      () => finish(true),
    );
    return () => {
      current = false;
    };
  }, [src]);

  const settled = result?.src === src ? result : undefined;
  return {
    region: src ? { "data-bones": "", "aria-busy": !settled } : {},
    src: settled && !settled.failed ? settled.src : undefined,
    failed: settled?.failed,
  };
}

type Marker = { "data-field"?: string };

export function Portrait({ person, ...marker }: { person?: Person } & Marker) {
  const photo = usePhoto(person?.id);
  return (
    <Avatar {...marker} data-bone="block" {...photo.region}>
      {photo.src && <img alt="" className="size-full object-cover" src={photo.src} />}
      {photo.failed && person && (
        <AvatarFallback>
          {person.name
            .split(" ")
            .map((word) => word[0])
            .join("")}
        </AvatarFallback>
      )}
    </Avatar>
  );
}

export function Identity({
  person,
  detail,
  ...marker
}: { person?: Person; detail?: string } & Marker) {
  return (
    <div className="identity" {...marker}>
      <Portrait person={person} />
      <div className="byline">
        <span data-bone-width="12ch">{person?.name}</span>
        <span data-bone-width="17ch">{detail}</span>
      </div>
    </div>
  );
}

export function Photo({ src, alt, ...marker }: { src?: string; alt: string } & Marker) {
  const photo = usePhoto(src);
  return (
    <div className="photo" {...marker} data-bone="block" {...photo.region}>
      {photo.src && <img src={photo.src} alt={alt} />}
      {photo.failed && <span>{alt} (image unavailable)</span>}
    </div>
  );
}

"use client";

import { Slider as SliderPrimitive } from "@base-ui/react/slider";

export function Slider({
  label,
  ...props
}: SliderPrimitive.Root.Props<number> & { label: string }) {
  return (
    <SliderPrimitive.Root data-slot="slider" thumbAlignment="edge" {...props}>
      <SliderPrimitive.Control className="relative flex h-6 w-full cursor-pointer touch-none items-center select-none">
        <SliderPrimitive.Track className="h-1 w-full overflow-hidden rounded-full bg-border">
          <SliderPrimitive.Indicator className="h-full bg-primary" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-label={label}
          className="block size-3.5 rounded-full border border-ring bg-background shadow-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/40"
        />
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, NavArrowDown } from "iconoir-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SelectProps<T extends string | number> = {
  label: string;
  value: T | null;
  options: readonly T[];
  onValueChange: (value: T) => void;
  format?: (value: T) => string;
  placeholder?: string;
  icon?: ReactNode;
  className?: string;
};

// The playground uses short, single-choice lists with a compact trigger.
export function Select<T extends string | number>({
  label,
  value,
  options,
  onValueChange,
  format = String,
  placeholder,
  icon,
  className,
}: SelectProps<T>) {
  const items = options.map((value) => ({ value, label: format(value) }));
  return (
    <SelectPrimitive.Root
      items={items}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next);
      }}
      modal={false}
    >
      <SelectPrimitive.Trigger
        data-slot="select-trigger"
        aria-label={label}
        className={cn(
          "inline-flex min-w-0 cursor-pointer items-center gap-2 rounded-md text-sm whitespace-nowrap outline-none select-none hover:bg-fd-accent/60 focus-visible:ring-2 focus-visible:ring-fd-ring data-popup-open:bg-fd-accent/60 [&_svg]:shrink-0",
          className,
        )}
      >
        {icon}
        <SelectPrimitive.Value
          data-slot="select-value"
          className="truncate"
          placeholder={placeholder}
        />
        <NavArrowDown aria-hidden="true" className="ms-auto size-3.5 text-fd-muted-foreground" />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner
          align="start"
          alignItemWithTrigger={false}
          sideOffset={5}
          className="isolate z-[100]"
        >
          <SelectPrimitive.Popup
            data-slot="select-content"
            className="min-w-[max(9rem,var(--anchor-width))] max-w-(--available-width) overflow-hidden rounded-lg border border-fd-border bg-fd-popover text-fd-popover-foreground shadow-lg outline-none"
          >
            <SelectPrimitive.List className="max-h-[min(20rem,var(--available-height))] overflow-y-auto overscroll-contain p-1">
              {items.map((item) => (
                <SelectPrimitive.Item
                  key={item.value}
                  value={item.value}
                  data-slot="select-item"
                  className="relative flex cursor-pointer items-center rounded-md py-1.5 ps-2 pe-8 text-[13px] leading-5 whitespace-nowrap outline-none select-none data-highlighted:bg-fd-accent data-highlighted:text-fd-accent-foreground data-selected:font-medium"
                >
                  <SelectPrimitive.ItemText>{item.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="absolute end-2">
                    <Check className="size-3.5" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

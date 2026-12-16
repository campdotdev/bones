"use client";

import { ToggleGroup as Group } from "@base-ui/react/toggle-group";
import { Toggle } from "@base-ui/react/toggle";

// View and device pickers always have one active item.
export function ToggleGroup<T extends string>({
  value,
  onValueChange,
  ...props
}: Omit<Group.Props<T>, "value" | "onValueChange" | "multiple"> & {
  value: T;
  onValueChange: (next: T) => void;
}) {
  return (
    <Group
      data-slot="toggle-group"
      value={[value]}
      onValueChange={([next]) => {
        if (next !== undefined) onValueChange(next);
      }}
      {...props}
    />
  );
}

export const ToggleGroupItem = Toggle;

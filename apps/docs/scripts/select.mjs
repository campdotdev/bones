export function picker(page, name, scope = page) {
  const trigger = scope.getByRole("combobox", { name, exact: true });
  return {
    async choose(option) {
      await trigger.click();
      await page.getByRole("option", { name: option, exact: true }).click();
    },
    value: () => trigger.locator('[data-slot="select-value"]').textContent(),
  };
}

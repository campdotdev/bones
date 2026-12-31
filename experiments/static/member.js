let controller;
const card = document.querySelector("[data-panel]");
const status = card.querySelector("[role=status]");
async function refresh(run) {
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;
  card.ariaBusy = "true";
  status.textContent = "";
  try {
    const response = await fetch("/api/profile?" + new URLSearchParams({ run }), { signal });
    if (!response.ok) throw new Error();
    const person = await response.json();
    if (signal.aborted) return;
    for (const field of card.querySelectorAll("[data-field]")) {
      const key = field.dataset.field;
      field.textContent = person?.[key === "avatar" ? "initials" : key] ?? "";
    }
    if (!person) status.textContent = "No member";
  } catch {
    if (!signal.aborted) status.textContent = "Request failed";
  } finally {
    if (!signal.aborted) card.ariaBusy = "false";
  }
}
const params = new URLSearchParams(location.search);
const run = params.get("run") ?? "normal";
if (params.has("reserve")) {
  card.setAttribute("data-bone-reserve", "");
  card.querySelector("[data-field=name]").dataset.boneLines = "2";
  card.querySelector("[data-field=bio]").dataset.boneLines = "4";
}
document.querySelector("#refresh").onclick = () => refresh(run);
document.querySelector("#other").onclick = () => refresh("other");
refresh(run);

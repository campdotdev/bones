const button = document.querySelector("#refresh");
button.addEventListener("htmx:beforeRequest", () => {
  document.querySelector("[data-panel]").ariaBusy = "true";
});
function failed() {
  const card = document.querySelector("[data-panel]");
  card.ariaBusy = "false";
  card.querySelector("[role=status]").textContent = "Request failed";
}
for (const event of ["htmx:responseError", "htmx:sendError", "htmx:timeout"]) {
  button.addEventListener(event, failed);
}

class MemberCard extends HTMLElement {
  async connectedCallback() {
    const root = this.attachShadow({ mode: "open" });
    root.append(document.querySelector("template").content.cloneNode(true));
    const region = root.querySelector("[data-panel]");
    try {
      const response = await fetch("/api/profile" + location.search);
      if (!response.ok) throw new Error();
      const person = await response.json();
      for (const field of region.querySelectorAll("[data-field]")) {
        field.textContent = person?.[field.dataset.field] ?? "";
      }
    } catch {
      region.querySelector("[role=status]").textContent = "Request failed";
    } finally {
      region.ariaBusy = "false";
    }
  }
}
customElements.define("member-card", MemberCard);

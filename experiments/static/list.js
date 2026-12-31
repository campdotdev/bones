import { createApp, ref, onMounted } from "/vue.js";
createApp({
  setup() {
    const rows = ref(Array(3).fill(null));
    const pending = ref(true);
    const message = ref("");
    const total = ref(null);
    const query = location.search;
    let controller;
    async function refresh() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      pending.value = true;
      message.value = "";
      try {
        const response = await fetch("/api/list" + query, { signal });
        if (!response.ok) throw new Error();
        rows.value = await response.json();
        if (!rows.value.length) message.value = "No members";
      } catch {
        if (!signal.aborted) {
          message.value = "Request failed";
          if (rows.value[0] === null) rows.value = [];
        }
      } finally {
        if (!signal.aborted) pending.value = false;
      }
    }
    onMounted(() => {
      refresh();
      fetch("/api/total" + query)
        .then((r) => r.json())
        .then((value) => (total.value = value))
        .catch(() => (total.value = "—"));
    });
    return { rows, pending, total, message, refresh };
  },
}).mount("#directory");

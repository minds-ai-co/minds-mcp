const SPEC_URL = "https://api.getminds.ai/api/v1/openapi.json";
const TRACKED_SPEC_URL = `${SPEC_URL}?utm_source=content&utm_medium=content&utm_campaign=content-seo-mcp-reference&utm_content=vercel-api-explorer-spec-error`;
const METHODS = ["get", "post", "put", "patch", "delete"];

const state = {
  operations: [],
  query: "",
  method: "all",
};

const elements = {
  list: document.querySelector("#endpoint-list"),
  empty: document.querySelector("#empty-state"),
  search: document.querySelector("#endpoint-search"),
  filters: document.querySelector("#method-filters"),
  live: document.querySelector("#live-state"),
  visible: document.querySelector("#visible-count"),
  operations: document.querySelector("#operation-count"),
  explore: document.querySelector("#explore-count"),
  resources: document.querySelector("#resource-count"),
  version: document.querySelector("#spec-version"),
  copy: document.querySelector("#copy-command"),
  command: document.querySelector("#client-command"),
};

function text(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function collectOperations(spec) {
  const operations = [];

  Object.entries(spec.paths || {}).forEach(([path, definition]) => {
    METHODS.forEach((method) => {
      const operation = definition?.[method];
      if (!operation) return;
      operations.push({
        method,
        path,
        summary: operation.summary || operation.description || operation.operationId || "API operation",
        operationId: operation.operationId || "",
        tag: operation.tags?.[0] || "Other",
      });
    });
  });

  return operations.sort((a, b) => a.tag.localeCompare(b.tag) || a.path.localeCompare(b.path));
}

function filteredOperations() {
  const query = state.query.trim().toLowerCase();
  return state.operations.filter((operation) => {
    const methodMatches = state.method === "all" || operation.method === state.method;
    const haystack = `${operation.method} ${operation.path} ${operation.summary} ${operation.operationId} ${operation.tag}`.toLowerCase();
    return methodMatches && (!query || haystack.includes(query));
  });
}

function renderOperations() {
  const operations = filteredOperations();
  elements.list.replaceChildren();
  elements.list.setAttribute("aria-busy", "false");
  elements.visible.textContent = String(operations.length);
  elements.empty.hidden = operations.length !== 0;

  const groups = new Map();
  operations.forEach((operation) => {
    if (!groups.has(operation.tag)) groups.set(operation.tag, []);
    groups.get(operation.tag).push(operation);
  });

  groups.forEach((items, tag) => {
    const group = document.createElement("section");
    group.className = "endpoint-group";
    group.append(text("h3", tag));

    items.forEach((operation) => {
      const row = document.createElement("article");
      row.className = "endpoint-row";
      row.append(
        text("span", operation.method.toUpperCase(), `method method-${operation.method}`),
        text("p", operation.path, "endpoint-path"),
        text("p", operation.summary, "endpoint-summary"),
      );
      group.append(row);
    });

    elements.list.append(group);
  });
}

async function loadSpec() {
  try {
    const response = await fetch(SPEC_URL, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Contract returned HTTP ${response.status}`);

    const spec = await response.json();
    state.operations = collectOperations(spec);
    const tags = [...new Set(state.operations.map((operation) => operation.tag))];

    elements.operations.textContent = String(state.operations.length);
    elements.explore.textContent = `Explore ${state.operations.length} operations`;
    elements.resources.textContent = String(tags.length);
    elements.version.textContent = `OpenAPI ${spec.openapi || "3.1"}`;
    elements.live.textContent = "Live source connected";
    elements.live.classList.add("is-live");
    renderOperations();
  } catch (error) {
    elements.live.textContent = "Source temporarily unavailable";
    elements.live.classList.add("is-error");
    elements.list.setAttribute("aria-busy", "false");
    elements.list.replaceChildren();
    const message = text("p", "The live contract could not be loaded. Open the source directly or try again shortly.", "load-message");
    const link = text("a", "Open the production OpenAPI document");
    link.href = TRACKED_SPEC_URL;
    message.append(" ", link);
    elements.list.append(message);
  }
}

elements.search.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderOperations();
});

elements.filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-method]");
  if (!button) return;

  state.method = button.dataset.method;
  elements.filters.querySelectorAll("button[data-method]").forEach((item) => {
    const active = item === button;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  renderOperations();
});

elements.copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(elements.command.textContent);
    elements.copy.textContent = "Copied";
    window.setTimeout(() => { elements.copy.textContent = "Copy command"; }, 1600);
  } catch {
    elements.copy.textContent = "Select command to copy";
  }
});

loadSpec();

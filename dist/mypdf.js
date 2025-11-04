(function(){
// src/lib.ts
function ensureContainer(selOrEl) {
  if (!selOrEl) {
    let el = document.getElementById("mypdf-root");
    if (!el) {
      el = document.createElement("div");
      el.id = "mypdf-root";
      document.body.appendChild(el);
    }
    return el;
  }
  if (typeof selOrEl === "string") {
    const found = document.querySelector(selOrEl);
    if (found) return found;
    const el = document.createElement("div");
    el.id = selOrEl.replace(/[^a-z0-9\-_]/gi, "_");
    document.body.appendChild(el);
    return el;
  }
  return selOrEl;
}
function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function mount(container, data) {
  container.innerHTML = `
    <div style="font-family: Inter, Arial, sans-serif; padding:16px;">
      <h2 style="margin:0 0 8px 0;">PDF render</h2>
      <pre style="white-space:pre-wrap;font-size:13px;">${escapeHtml(JSON.stringify(data, null, 2))}</pre>
    </div>
  `;
}
async function render(target, data) {
  const container = ensureContainer(target);
  mount(container, data ?? {});
  return Promise.resolve();
}
var lib_default = {
  render
};

// src/wrapper.ts
window.MyPdfRenderer = {
  render: lib_default.render,
  ready: Promise.resolve()
};

})();

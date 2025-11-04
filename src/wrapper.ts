import lib from "./lib.ts";

declare global { interface Window { MyPdfRenderer?: any; } }

window.MyPdfRenderer = {
  render: lib.render,
  ready: Promise.resolve(),
};

import * as React from "react";
import * as ReactDOM from "react-dom";
import * as Client from "react-dom/client";
import * as JSX from "react/jsx-runtime";
const w = window as any;
w.React = React; w.ReactDOM = ReactDOM; w.ReactDOMClient = Client; w.ReactJSX = JSX;
const reg: Record<string, React.ComponentType> = {};
class Boundary extends React.Component<{ children: React.ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  componentDidCatch() { parent.postMessage({ pv: "error" }, "*"); }
  render() { return this.state.err ? <p className="pv-err">이 예시는 여기서 그리지 못했어요.</p> : this.props.children; }
}
let root: Client.Root | null = null;
w.__PV = {
  reg(o: Record<string, React.ComponentType>) { Object.assign(reg, o); },
  render(slug: string) {
    const C = reg[slug];
    const el = document.getElementById("stage")!;
    if (!root) root = Client.createRoot(el);
    root.render(C ? <Boundary><C /></Boundary> : <p className="pv-err">예시를 찾지 못했어요.</p>);
    parent.postMessage({ pv: C ? "ready" : "missing" }, "*");
  },
};

import { useSelectionState } from "../pages/creation/useSelectionState";

describe("useSelectionState", () => {
  it("toggleSymbol should add and remove symbols", () => {
    const hook = useSelectionState();
    const symbol = {
      id: "sym",
      name: "test",
      category: "瓷纹" as const,
      cover: ""
    };
    hook.actions.toggleSymbol(symbol);
    expect(hook.state.selectedSymbols.length).toBe(1);
    hook.actions.toggleSymbol(symbol);
    expect(hook.state.selectedSymbols.length).toBe(0);
  });

  it("setStrength should clamp between 0 and 1", () => {
    const hook = useSelectionState();
    hook.actions.setStrength(1.5);
    expect(hook.state.styleStrength).toBe(1);
    hook.actions.setStrength(-0.5);
    expect(hook.state.styleStrength).toBe(0);
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { useUiStore } from "./ui.store";

describe("useUiStore", () => {
  beforeEach(() => {
    useUiStore.getState().closeAllOverlays();
  });

  it("opens cart and closes other overlays", () => {
    useUiStore.getState().openMobileMenu();
    expect(useUiStore.getState().isMobileMenuOpen).toBe(true);

    useUiStore.getState().openCart();
    expect(useUiStore.getState().isCartOpen).toBe(true);
    expect(useUiStore.getState().isMobileMenuOpen).toBe(false);
    expect(useUiStore.getState().isSearchOpen).toBe(false);
  });

  it("toggles search and closes all overlays cleanly", () => {
    useUiStore.getState().toggleSearch();
    expect(useUiStore.getState().isSearchOpen).toBe(true);

    useUiStore.getState().closeAllOverlays();
    expect(useUiStore.getState().isCartOpen).toBe(false);
    expect(useUiStore.getState().isMobileMenuOpen).toBe(false);
    expect(useUiStore.getState().isSearchOpen).toBe(false);
  });
});

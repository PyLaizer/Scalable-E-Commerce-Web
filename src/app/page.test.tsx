import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage (KŌRA Storefront Shell)", () => {
  it("renders the editorial hero, wordmark, and value strip", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: /form reduced to essence\./i })
    ).toBeInTheDocument();
    expect(screen.getAllByText("KŌRA").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/curated objects/i)).toBeInTheDocument();
  });

  it("toggles the interactive object specification sheet on the hero caption", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const captionButton = screen.getByRole("button", {
      name: /fig\. 01 — monolith lamp — \$420/i,
    });
    expect(screen.queryByText(/object specification/i)).not.toBeInTheDocument();

    await user.click(captionButton);
    expect(screen.getByText(/object specification/i)).toBeInTheDocument();
    expect(screen.getByText(/340 × 180 mm/i)).toBeInTheDocument();
  });
});

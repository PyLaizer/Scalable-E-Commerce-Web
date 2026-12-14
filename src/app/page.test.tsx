import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders the Stage 0 foundation heading", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("heading", { name: /scalable e-commerce web/i })
    ).toBeInTheDocument();
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "./renderApp";
import { AUTH_STORAGE_KEY } from "../hooks/useAuth";

const sidebar = () => document.getElementById("app-sidebar")!;
const openButton = () => screen.getByRole("button", { name: "Open navigation menu" });

describe("REQ-RADM-007 responsive mobile sidebar", () => {
  beforeEach(() => {
    localStorage.setItem(AUTH_STORAGE_KEY, "true");
  });

  it("starts collapsed on mobile with an accessible toggle", () => {
    renderApp("/");
    const toggle = openButton();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "app-sidebar");
    expect(sidebar().className).toContain("-translate-x-full");
    expect(screen.queryByTestId("sidebar-backdrop")).not.toBeInTheDocument();
  });

  it("keeps the desktop sidebar static and visible on md+ screens", () => {
    renderApp("/");
    expect(sidebar().className).toContain("md:static");
    expect(sidebar().className).toContain("md:translate-x-0");
    // The mobile top bar is hidden from md upward.
    expect(openButton().closest("header")!.className).toContain("md:hidden");
  });

  it("opens and closes the drawer with the toggle button", async () => {
    renderApp("/");
    const user = userEvent.setup();

    await user.click(openButton());
    const closeToggle = screen.getByRole("button", { name: "Close navigation menu", expanded: true });
    expect(closeToggle).toHaveAttribute("aria-expanded", "true");
    expect(sidebar().className).toContain("translate-x-0");
    expect(sidebar().className).not.toContain("-translate-x-full");
    expect(screen.getByTestId("sidebar-backdrop")).toBeInTheDocument();

    await user.click(closeToggle);
    expect(openButton()).toHaveAttribute("aria-expanded", "false");
    expect(sidebar().className).toContain("-translate-x-full");
    expect(screen.queryByTestId("sidebar-backdrop")).not.toBeInTheDocument();
  });

  it("closes the drawer when the backdrop is tapped", async () => {
    renderApp("/");
    const user = userEvent.setup();
    await user.click(openButton());
    await user.click(screen.getByTestId("sidebar-backdrop"));
    expect(openButton()).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the drawer with the in-drawer close button", async () => {
    renderApp("/");
    const user = userEvent.setup();
    await user.click(openButton());
    const closeButtons = screen.getAllByRole("button", { name: "Close navigation menu" });
    const inDrawer = closeButtons.find((b) => sidebar().contains(b))!;
    await user.click(inDrawer);
    expect(openButton()).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the drawer on Escape", async () => {
    renderApp("/");
    const user = userEvent.setup();
    await user.click(openButton());
    await user.keyboard("{Escape}");
    expect(openButton()).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the drawer after navigating to another page", async () => {
    renderApp("/");
    const user = userEvent.setup();
    await user.click(openButton());
    await user.click(screen.getByRole("link", { name: "Analytics" }));
    expect(openButton()).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("link", { name: "Analytics" })).toHaveAttribute("aria-current", "page");
  });
});

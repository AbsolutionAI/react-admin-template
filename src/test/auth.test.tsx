import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "./renderApp";
import {
  AUTH_STORAGE_KEY,
  DEMO_CREDENTIALS,
  validateCredentials,
} from "../hooks/useAuth";

async function signIn(email: string, password: string) {
  const user = userEvent.setup();
  const emailInput = screen.getByLabelText("Email");
  const passwordInput = screen.getByLabelText("Password");
  await user.clear(emailInput);
  await user.type(emailInput, email);
  await user.clear(passwordInput);
  await user.type(passwordInput, password);
  await user.click(screen.getByRole("button", { name: "Sign In" }));
  return user;
}

describe("REQ-RADM-006 demo authentication", () => {
  it("validateCredentials accepts only the documented demo credentials", () => {
    expect(validateCredentials(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password)).toBe(true);
    expect(validateCredentials("  Admin@Demo.com ", DEMO_CREDENTIALS.password)).toBe(true);
    expect(validateCredentials(DEMO_CREDENTIALS.email, "wrong-password")).toBe(false);
    expect(validateCredentials(DEMO_CREDENTIALS.email, "Password")).toBe(false);
    expect(validateCredentials("other@example.com", DEMO_CREDENTIALS.password)).toBe(false);
    expect(validateCredentials("", "")).toBe(false);
  });

  it("shows the login page with documented demo credentials when signed out", () => {
    renderApp("/");
    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
    expect(
      screen.getByText(`Demo: ${DEMO_CREDENTIALS.email} / ${DEMO_CREDENTIALS.password}`)
    ).toBeInTheDocument();
  });

  it("redirects signed-out visitors from protected routes to the login page", () => {
    renderApp("/users");
    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Logout" })).not.toBeInTheDocument();
  });

  it("rejects a wrong password with an inline error and stays signed out", async () => {
    renderApp("/login");
    await signIn(DEMO_CREDENTIALS.email, "not-the-password");

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(/invalid email or password/i);
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Logout" })).not.toBeInTheDocument();
  });

  it("rejects a wrong email even with the correct password", async () => {
    renderApp("/login");
    await signIn("intruder@example.com", DEMO_CREDENTIALS.password);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
  });

  it("clears the error once the user edits a field", async () => {
    renderApp("/login");
    const user = await signIn(DEMO_CREDENTIALS.email, "nope");
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Password"), "x");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("signs in with valid demo credentials without a page reload", async () => {
    renderApp("/login");
    await signIn(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);

    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBe("true");
    expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign In" })).not.toBeInTheDocument();
  });

  it("returns the user to the protected route they originally requested", async () => {
    renderApp("/users");
    await signIn(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
    expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Users" })).toHaveAttribute("aria-current", "page");
  });

  it("restores a persisted session on load", () => {
    localStorage.setItem(AUTH_STORAGE_KEY, "true");
    renderApp("/");
    expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
  });

  it("logout resets auth state, clears storage and shows the login page", async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, "true");
    renderApp("/");
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Logout" }));

    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Logout" })).not.toBeInTheDocument();
  });

  it("keeps protected routes blocked after logout", async () => {
    renderApp("/login");
    const user = await signIn(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
    await user.click(screen.getByRole("button", { name: "Logout" }));
    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();

    // Signing back in works without reloading (reactive state, not one-shot read).
    await signIn(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
    expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
  });
});

"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";
export default function Login() {
  const [message, set] = useState("");
  return (
    <>
      <h1>Campus sign in</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const values = Object.fromEntries(new FormData(e.currentTarget));
          try {
            const result = await signIn("credentials", {
              ...values,
              redirect: false,
            });
            if (result?.ok) {
              const next = new URLSearchParams(location.search).get(
                "callbackUrl",
              );
              location.assign(
                next === "/staff" || next === "/dashboard"
                  ? next
                  : values.username === "staff1"
                    ? "/staff"
                    : "/dashboard",
              );
            } else set("Check your username and password.");
          } catch {
            set("Sign in unavailable. Try again.");
          }
        }}
      >
        <label>
          Username
          <input required name="username" autoComplete="username" />
        </label>
        <label>
          Password
          <input
            required
            type="password"
            name="password"
            autoComplete="current-password"
          />
        </label>
        <button>Sign in</button>
      </form>
      <p role="alert">{message}</p>
    </>
  );
}

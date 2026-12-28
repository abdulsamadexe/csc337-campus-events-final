"use client";
import { useState } from "react";
import type { EventRow } from "./Card";
export default function Form({
  events,
  initial,
  onReserve,
  pending,
  message,
}: {
  events: EventRow[];
  initial?: string;
  onReserve: (id: number) => void;
  pending: boolean;
  message: string;
}) {
  const [choice, set] = useState(initial || ""),
    [error, validate] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!choice) {
          validate("Choose an event first.");
          return;
        }
        validate("");
        onReserve(Number(choice));
      }}
    >
      <label>
        Event
        <select
          value={choice}
          onChange={(e) => {
            set(e.target.value);
            validate("");
          }}
        >
          <option value="">Choose an event</option>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
      </label>
      <button disabled={pending}>Reserve seat</button>
      {(error || message) && <p role="alert">{error || message}</p>}
    </form>
  );
}

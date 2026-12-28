import { fireEvent, render, screen } from "@testing-library/react";
import Card from "../components/Card";
import Form from "../components/Form";
test("empty selection shows validation and skips mutation", () => {
  const reserve = jest.fn();
  render(<Form events={[]} pending={false} message="" onReserve={reserve} />);
  fireEvent.click(screen.getByRole("button", { name: "Reserve seat" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Choose an event first");
  expect(reserve).not.toHaveBeenCalled();
});
test("card displays remaining seats and links to its detail page", () => {
  render(
    <Card
      event={{ id: 3, title: "Design clinic", capacity: 20, available: 6 }}
    />,
  );
  expect(screen.getByText("6 seats available")).toBeVisible();
  expect(screen.getByRole("link", { name: "Design clinic" })).toHaveAttribute(
    "href",
    "/resources/3",
  );
});

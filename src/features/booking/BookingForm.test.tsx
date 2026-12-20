import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { packages } from "../../data/packages";
import { BookingForm } from "./BookingForm";

const TODAY = "2026-06-01";
const bali = packages[0];

function setup(onSubmit = vi.fn()) {
  render(<BookingForm packages={packages} today={TODAY} onSubmit={onSubmit} />);
  return { onSubmit, user: userEvent.setup() };
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(screen.getByLabelText("Package"), bali.id);
  await user.type(screen.getByLabelText("Traveller name"), "Ada Lovelace");
  await user.type(screen.getByLabelText("Departure date"), "2026-06-15");
}

describe("BookingForm", () => {
  it("renders its heading and the offline payment note (B9)", () => {
    setup();
    expect(screen.getByRole("heading", { name: "Book your holiday" })).toBeInTheDocument();
    expect(screen.getByText("Payment is handled offline in this POC.")).toBeInTheDocument();
  });

  it("shows field errors linked via aria-describedby (B1, B2, B4, B10)", async () => {
    const { user, onSubmit } = setup();
    await user.click(screen.getByRole("button", { name: "Request booking" }));
    const name = screen.getByLabelText("Traveller name");
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription(/between 2 and 80/);
    expect(screen.getByLabelText("Package")).toHaveAccessibleDescription(/choose a holiday package/i);
    expect(screen.getByLabelText("Departure date")).toHaveAccessibleDescription(/valid departure date/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a departure less than 14 days away (B4)", async () => {
    const { user } = setup();
    await fillValid(user);
    const date = screen.getByLabelText("Departure date");
    await user.clear(date);
    await user.type(date, "2026-06-14");
    await user.click(screen.getByRole("button", { name: "Request booking" }));
    expect(date).toHaveAccessibleDescription(/at least 14 days/);
  });

  it("shows an estimated 'from' total (B6)", async () => {
    const { user } = setup();
    await user.selectOptions(screen.getByLabelText("Package"), bali.id);
    await user.clear(screen.getByLabelText("Number of travellers"));
    await user.type(screen.getByLabelText("Number of travellers"), "2");
    expect(screen.getByText("Estimated total from $2,598")).toBeInTheDocument();
  });

  it("replaces the form with a contact message for 10+ travellers (B3)", async () => {
    const { user } = setup();
    await fillValid(user);
    await user.clear(screen.getByLabelText("Number of travellers"));
    await user.type(screen.getByLabelText("Number of travellers"), "10");
    await user.click(screen.getByRole("button", { name: "Request booking" }));
    expect(screen.getByText("Groups of 10+: contact our team")).toBeInTheDocument();
    expect(screen.queryByLabelText("Traveller name")).not.toBeInTheDocument();
  });

  it("submits trimmed valid input", async () => {
    const { user, onSubmit } = setup();
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: "Request booking" }));
    expect(onSubmit).toHaveBeenCalledWith({
      packageId: bali.id,
      travellerName: "Ada Lovelace",
      travellers: 1,
      departureDate: "2026-06-15",
    });
  });
});

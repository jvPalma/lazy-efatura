import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToggleSection } from "./ToggleSection";

const defaultProps = {
  enabled: true,
  onToggle: vi.fn(),
  onExport: vi.fn(),
  onImport: vi.fn(),
};

describe("ToggleSection", () => {
  it("renders the toggle checkbox", () => {
    render(<ToggleSection {...defaultProps} />);
    const checkbox = screen.getByTestId("toggle-enabled");
    expect(checkbox).toBeInTheDocument();
  });

  it("shows checked state when enabled", () => {
    render(<ToggleSection {...defaultProps} enabled={true} />);
    const checkbox = screen.getByTestId("toggle-enabled") as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
  });

  it("shows unchecked state when disabled", () => {
    render(<ToggleSection {...defaultProps} enabled={false} />);
    const checkbox = screen.getByTestId("toggle-enabled") as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
  });

  it("calls onToggle with false when unchecking", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<ToggleSection {...defaultProps} onToggle={onToggle} />);

    await user.click(screen.getByTestId("toggle-enabled"));
    expect(onToggle).toHaveBeenCalledWith(false);
  });

  it("calls onToggle with true when checking", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <ToggleSection {...defaultProps} enabled={false} onToggle={onToggle} />,
    );

    await user.click(screen.getByTestId("toggle-enabled"));
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it("displays the label text", () => {
    render(<ToggleSection {...defaultProps} />);
    expect(screen.getByText("Ativo")).toBeInTheDocument();
  });

  it("calls onExport when export button is clicked", async () => {
    const user = userEvent.setup();
    const onExport = vi.fn();
    render(<ToggleSection {...defaultProps} onExport={onExport} />);

    await user.click(screen.getByLabelText("Exportar dados"));
    expect(onExport).toHaveBeenCalledOnce();
  });

  it("calls onImport when import button is clicked", async () => {
    const user = userEvent.setup();
    const onImport = vi.fn();
    render(<ToggleSection {...defaultProps} onImport={onImport} />);

    await user.click(screen.getByLabelText("Importar dados"));
    expect(onImport).toHaveBeenCalledOnce();
  });
});

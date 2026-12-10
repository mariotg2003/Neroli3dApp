import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ModalCard from "../components/modal_card";

vi.mock("../customHooks/findImg", () => ({
  useSearchInfo: (name: string) => ({
    name,
    url: "/portada.webp",
    images: name === "varias" ? ["/portada.webp", "/detalle.webp", "/reverso.webp"] : ["/portada.webp"],
    description: "Descripción del producto",
  }),
}));

describe("galería de producto", () => {
  it("navega por las fotos, permite deslizar y vuelve a la portada al cerrar", async () => {
    const user = userEvent.setup();
    render(<ModalCard producto="Pines" productoName="varias" />);

    await user.click(screen.getByRole("button", { name: "Ver más" }));
    const gallery = screen.getByRole("region", { name: "Fotos de Pines" });
    expect(within(gallery).getByRole("img")).toHaveAttribute("src", "/portada.webp");

    await user.click(within(gallery).getByRole("button", { name: "Imagen anterior" }));
    expect(within(gallery).getByRole("img")).toHaveAttribute("src", "/reverso.webp");
    await user.click(within(gallery).getByRole("button", { name: "Imagen siguiente" }));
    expect(within(gallery).getByText("Imagen 1 de 3")).toBeInTheDocument();

    fireEvent.touchStart(gallery, { touches: [{ clientX: 150, clientY: 50 }], changedTouches: [{ clientX: 150, clientY: 50 }] });
    fireEvent.touchEnd(gallery, { changedTouches: [{ clientX: 60, clientY: 55 }] });
    expect(within(gallery).getByRole("img")).toHaveAttribute("src", "/detalle.webp");
    fireEvent.touchStart(gallery, { touches: [{ clientX: 150, clientY: 50 }], changedTouches: [{ clientX: 150, clientY: 50 }] });
    fireEvent.touchEnd(gallery, { changedTouches: [{ clientX: 140, clientY: 150 }] });
    expect(within(gallery).getByRole("img")).toHaveAttribute("src", "/detalle.webp");

    await user.click(screen.getByRole("button", { name: "Cerrar" }));
    await user.click(screen.getByRole("button", { name: "Ver más" }));
    expect(screen.getByRole("img", { name: "Pines, imagen 1 de 3" })).toHaveAttribute("src", "/portada.webp");
  });

  it("muestra el indicador y desactiva la navegación cuando solo hay una imagen", async () => {
    const user = userEvent.setup();
    render(<ModalCard producto="Pines" productoName="una" />);
    await user.click(screen.getByRole("button", { name: "Ver más" }));
    expect(screen.getByRole("img", { name: "Pines, imagen 1 de 1" })).toBeInTheDocument();
    expect(screen.getByText("Imagen 1 de 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Imagen anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Imagen siguiente" })).toBeDisabled();
  });
});

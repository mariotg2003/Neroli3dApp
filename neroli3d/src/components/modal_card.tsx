import * as Dialog from "@radix-ui/react-dialog";
import { useRef, useState } from "react";
import "./components_css/modal_card.css";
import {useSearchInfo} from "../customHooks/findImg";

function ModalCard({producto, productoName}:{producto:string, productoName:string}) {
    const [abierto, setAbierto] = useState(false);
    const [imageIndex, setImageIndex] = useState(0);
    const touchStart = useRef<{ x: number; y: number } | null>(null);

    const product = useSearchInfo(productoName);
    if (!product) return null;

    function changeImage(direction: number) {
        if (!product) return;
        setImageIndex((current) => (current + direction + product.images.length) % product.images.length);
    }

    return (
        <>
            <Dialog.Root open={abierto} onOpenChange={(open) => {
                setAbierto(open);
                if (!open) setImageIndex(0);
            }}>
                <Dialog.Trigger asChild><button className="button-card" type="button">Ver más</button></Dialog.Trigger>
                <Dialog.Portal>
                    <Dialog.Overlay className="back"/>

                    <Dialog.Content className="content">
                        <div className="modal-img" role="region" aria-label={`Fotos de ${producto}`} aria-roledescription="carrusel"
                            onTouchStart={(event) => {
                                const touch = event.touches[0];
                                touchStart.current = { x: touch.clientX, y: touch.clientY };
                            }}
                            onTouchEnd={(event) => {
                                const start = touchStart.current;
                                touchStart.current = null;
                                if (!start || product.images.length < 2) return;
                                const touch = event.changedTouches[0];
                                const deltaX = touch.clientX - start.x;
                                const deltaY = touch.clientY - start.y;
                                if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) changeImage(deltaX < 0 ? 1 : -1);
                            }}
                            onTouchCancel={() => { touchStart.current = null; }}>
                            <img className="catalog-img" src={product.images[imageIndex]} alt={`${producto}, imagen ${imageIndex + 1} de ${product.images.length}`} />
                            <div className="carousel-controls">
                                <button type="button" className="carousel-button" aria-label="Imagen anterior" disabled={product.images.length < 2} onClick={() => changeImage(-1)}>‹</button>
                                <span aria-live="polite" aria-atomic="true">Imagen {imageIndex + 1} de {product.images.length}</span>
                                <button type="button" className="carousel-button" aria-label="Imagen siguiente" disabled={product.images.length < 2} onClick={() => changeImage(1)}>›</button>
                            </div>
                        </div>
                        <div className="modal-info">
                            <div className="modal-title">
                                <Dialog.Title>{producto}</Dialog.Title>
                            </div>
                            
                            <div className="modal-text">
                                <Dialog.Description>{product.description}</Dialog.Description>
                            </div>

                            <Dialog.Close asChild>
                                <button type="button" className="button-card">Cerrar</button>
                            </Dialog.Close>
                        </div>

                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </>
    );
}

export default ModalCard;
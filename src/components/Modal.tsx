import React, { useEffect } from "react";

interface ModalProps {
    title: string;
    onClose: () => void;
    children?: React.ReactNode;
    footer?: React.ReactNode;
    headerExtra?: React.ReactNode;
    variant?: "sheet" | "dialog";
    zIndexClass?: string;
}

const Modal = ({
    title,
    onClose,
    children,
    footer,
    headerExtra,
    variant = "sheet",
    zIndexClass,
}: ModalProps) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) onClose();
    };

    if (variant === "dialog") {
        return (
            <div
                className={`modal-overlay-dialog ${zIndexClass ?? ""}`}
                onClick={handleBackdropClick}
            >
                <div className="modal-dialog" role="dialog" aria-modal="true" aria-label={title}>
                    <h1 className="titre mb-0 text-xl">{title}</h1>
                    {children}
                    {footer && <div className="w-full">{footer}</div>}
                </div>
            </div>
        );
    }

    return (
        <div
            className={`modal-overlay ${zIndexClass ?? ""}`}
            onClick={handleBackdropClick}
        >
            <div className="modal-sheet" role="dialog" aria-modal="true" aria-label={title}>
                <div className="modal-header">
                    <div className="modal-handle" aria-hidden="true" />
                    <h1 className="titre mb-0 text-xl sm:text-2xl">{title}</h1>
                    {headerExtra && <div className="mt-3">{headerExtra}</div>}
                </div>
                {children && <div className="modal-body">{children}</div>}
                {footer && <div className="modal-footer">{footer}</div>}
            </div>
        </div>
    );
};

export default Modal;

import { useEffect, type RefObject } from "react";

/** Sluit een uitklapmenu bij een klik ernaast of op Escape. */
function useClickOutside(ref: RefObject<HTMLElement | null>, isActive: boolean, onClose: () => void) {
    useEffect(() => {
        if (!isActive) return;

        function handleClickOutside(event: MouseEvent) {
            if (!ref.current?.contains(event.target as Node)) onClose();
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") onClose();
        }

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [ref, isActive, onClose]);
}

export default useClickOutside;

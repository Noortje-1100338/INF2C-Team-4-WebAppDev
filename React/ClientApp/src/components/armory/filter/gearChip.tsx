import { Plus, X } from "lucide-react";

interface GearChipProps {
    label: string;
    selected?: boolean;
    icon?: "add" | "remove" | "none";
    onClick: () => void;
    ariaLabel?: string;
}

function GearChip({ label, selected = false, icon = "none", onClick, ariaLabel }: GearChipProps ) {
    return (
        <button type="button" className={`gear-chip ${selected ? "is-selected" : ""}`} onClick={onClick}
            aria-pressed={icon === "none" ? undefined : selected}
            aria-label={ariaLabel}
        >
        <span>{label}</span>
        {icon === "add" && <Plus size={12} strokeWidth={2.2} aria-hidden="true" />}
        {icon === "remove" && <X size={12} strokeWidth={2.2} aria-hidden="true" />}
        </button>
    )
}

export default GearChip;
import { useRef, useState } from "react";
import { ArrowUpDown, Check } from "lucide-react";
import useClickOutside from "../../../hooks/useClickOutside";

interface GearSortSelectProps {
    value: string;
    options: { value: string; label: string }[];
    onChange: (valueL: string) => void;
}

function GearSortSelect({ value, options, onChange }: GearSortSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useClickOutside(containerRef, isOpen, () => setIsOpen(false));

    const activeLabel = options.find((option) => option.value === value)?.label ?? "";

    return (
        <div className="gear-sort" ref={containerRef}> 
            <button type="button" className={`gear-sort-toggle ${isOpen ? "is-open" : ""}`}
                onClick={() => setIsOpen((open) => !open)}
                aria-expanded={isOpen}
                aria-label="Sort gear"
                >
                <ArrowUpDown size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>{activeLabel}</span>
            </button>
            {isOpen && (
                <ul className="gear-sort-menu" role="listbox">
                    {options.map((option) => (
                        <li key={option.value}>
                            <button type="button" className={`gear-sort-option ${option.value === value ? "is-active" : ""}`}
                                role="option"
                                aria-selected={option.value === value}
                                onClick={() => {
                                    onChange(option.value);
                                    setIsOpen(false);
                                }}
                            >
                                <span>{option.label}</span>
                                {option.value === value && <Check size={14} strokeWidth={2.2} aria-hidden="true" />}
                            </button>
                        </li>
                    )) }
                </ul>
            )}
        </div>
    )
}

export default GearSortSelect;
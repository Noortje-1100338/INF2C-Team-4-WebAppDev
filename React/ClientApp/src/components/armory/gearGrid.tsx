import type { GearItem } from "../../services/gearRepository"
import GearCard from "./gearCard"
import "./gearGrid.css"

interface GearGridProps {
    items: GearItem[];
    viewMode: "grid" | "list";
}

function GearGrid({ items, viewMode }: GearGridProps) {
    if (items.length === 0) {
        return(
            <p className="gear-grid-empty">No gear found. Add one first.</p>
        )
    }
    return (
        <ul className={`gear-grid gear-grid-${viewMode}`}>
            {items.map(item => (
                <li key={item.id}>
                    <GearCard gear={item} />
                </li>
            ))}
        </ul>
    )
}

export default GearGrid;
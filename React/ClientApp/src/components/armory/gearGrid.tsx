import type { GearItem } from "../../services/gearRepository"
import GearCard from "./gearCard"
import "./gearGrid.css"

interface GearGridProps {
    items: GearItem[];
    viewMode: "grid" | "list";
    isFiltered?: boolean;
    onClearFilters?: () => void;
}

function GearGrid({ items, viewMode, isFiltered = false, onClearFilters }: GearGridProps) {
    if (items.length === 0) {
        return(
            <div className="gear-grid-empty">
                {isFiltered ? (
                    <>
                        <h2>No gear found</h2>
                            <p>Adjust your filters or search for another name.</p>
                            {onClearFilters && (
                                <button type="button" className="gear-grid-empty-action" onClick={onClearFilters}>
                                    Clear filters
                                </button>
                            )}
                    </>
                ) : (
                    <>
                        <h2>No gear yet</h2>
                        <p>Add a piece of gear to get started.</p>
                    </>
                )}
            </div>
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
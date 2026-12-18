import { useRef, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react"
import useClickOutside from "../../hooks/useClickOutside";
import GearChip from "../armory/filter/gearChip";
import GearSortSelect from "../armory/filter/gearSortSelect";
import type { Creature, Region } from "./reports"
import "../armory/filter/gearFilters.css";

export type ReportSort = "newest" | "oldest";

export interface ReportFilterState {
    search: string;
    sort: ReportSort;
    regionId: number | null;
    creatureId: number | null;
    status: "draft" | "filed" | null;
}

export const emptyReportFilters: ReportFilterState = {
    search: "",
    sort: "newest",
    regionId: null,
    creatureId: null,
    status: null,
};

export function hasActiveReportFilters(filters: ReportFilterState) {
    return filters.search.trim() !== ""
        || filters.regionId !== null
        || filters.creatureId !== null
        || filters.status !== null;
}

interface ReportFiltersProps {
    filters: ReportFilterState;
    onChange: (filters: ReportFilterState) => void;
    regions: Region[];
    creatures: Creature[];
    resultCount: number;
}

const sortOptions = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
];

const statusOptions = [
    { value: "draft" as const, label: "Draft" },
    { value: "filed" as const, label: "Filed" },
];

function ReportFilters({ filters, onChange, regions, creatures, resultCount }: ReportFiltersProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useClickOutside(dropdownRef, isOpen, () => setIsOpen(false));

    const activeChips = [
        filters.regionId !== null && {
            key: "region",
            label: `Region: ${regions.find((region) => region.id === filters.regionId)?.name ?? ""}`,
            remove: () => onChange({ ...filters, regionId: null }),
        },
        filters.creatureId !== null && {
            key: "creature",
            label: `Creature: ${creatures.find((creature) => creature.id === filters.creatureId)?.name ?? ""}`,
            remove: () => onChange({ ...filters, creatureId: null }),
        },
        filters.status !== null && {
            key: "status",
            label: `Status: ${filters.status}`,
            remove: () => onChange({ ...filters, status: null }),
        },
    ].filter((chip) => chip !== false);

    function clearAll() {
        onChange({ ...emptyReportFilters, search: filters.search, sort: filters.sort });
    }

    return (
        <section className="gear-filters" aria-label="Filter reports">
            <div className="gear-filters-bar">
                <div className="gear-search">
                    <Search size={16} strokeWidth={1.8} aria-hidden="true" />
                    <input
                        type="search"
                        value={filters.search}
                        onChange={(event) => onChange({ ...filters, search: event.target.value })}
                        placeholder="Search reports..."
                        aria-label="Search reports"
                    />
                </div>

                <div className="gear-filter-dropdown" ref={dropdownRef}>
                    <button
                        type="button"
                        className={`gear-filter-toggle ${activeChips.length > 0 ? "is-active" : ""}`}
                        onClick={() => setIsOpen((open) => !open)}
                        aria-expanded={isOpen}
                    >
                        <SlidersHorizontal size={15} strokeWidth={1.8} aria-hidden="true" />
                        <span>Filters</span>
                        {activeChips.length > 0 && (
                            <span className="gear-filter-count">{activeChips.length}</span>
                        )}
                    </button>

                    {isOpen && (
                        <div className="gear-filter-panel">
                            <fieldset className="gear-filter-group">
                                <legend>Region</legend>
                                <div className="gear-filter-options">
                                    {regions.map((region) => {
                                        const isSelected = filters.regionId === region.id;
                                        return (
                                            <GearChip
                                                key={region.id}
                                                label={region.name}
                                                selected={isSelected}
                                                icon={isSelected ? "remove" : "add"}
                                                onClick={() => onChange({ ...filters, regionId: isSelected ? null : region.id })}
                                            />
                                        );
                                    })}
                                </div>
                            </fieldset>

                            <fieldset className="gear-filter-group">
                                <legend>Creature</legend>
                                <div className="gear-filter-options">
                                    {creatures.map((creature) => {
                                        const isSelected = filters.creatureId === creature.id;
                                        return (
                                            <GearChip
                                                key={creature.id}
                                                label={creature.name}
                                                selected={isSelected}
                                                icon={isSelected ? "remove" : "add"}
                                                onClick={() => onChange({ ...filters, creatureId: isSelected ? null : creature.id })}
                                            />
                                        );
                                    })}
                                </div>
                            </fieldset>

                            <fieldset className="gear-filter-group">
                                <legend>Status</legend>
                                <div className="gear-filter-options">
                                    {statusOptions.map((option) => {
                                        const isSelected = filters.status === option.value;
                                        return (
                                            <GearChip
                                                key={option.value}
                                                label={option.label}
                                                selected={isSelected}
                                                icon={isSelected ? "remove" : "add"}
                                                onClick={() => onChange({ ...filters, status: isSelected ? null : option.value })}
                                            />
                                        );
                                    })}
                                </div>
                            </fieldset>

                            <div className="gear-filter-panel-actions">
                                <button type="button" className="gear-filter-link" onClick={clearAll} disabled={activeChips.length === 0}>
                                    Clear All
                                </button>
                                <button type="button" className="gear-filter-apply" onClick={() => setIsOpen(false)}>
                                    Show {resultCount} {resultCount === 1 ? "result" : "results"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <GearSortSelect
                    value={filters.sort}
                    options={sortOptions}
                    onChange={(sort) => onChange({ ...filters, sort: sort as ReportSort })}
                />

                <div className="gear-filters-bar-end">
                    <span className="gear-filter-summary">
                        {resultCount} {resultCount === 1 ? "report" : "reports"}
                    </span>
                </div>
            </div>

            {activeChips.length > 0 && (
                <div className="gear-active-filters">
                    <div className="gear-active-filters-list">
                        {activeChips.map((chip) => (
                            <GearChip
                                key={chip.key}
                                label={chip.label}
                                selected
                                icon="remove"
                                onClick={chip.remove}
                                ariaLabel={`Remove filter ${chip.label}`}
                            />
                        ))}
                    </div>
                    <button type="button" className="gear-filter-link gear active-filters-clear" onClick={clearAll}>
                        Clear all
                    </button>
                </div>
            )}
        </section>
    );
}

export default ReportFilters;




import { useRef, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { gearKindLabels, gearConditionLabels }  from "../../../constants/gearLabels";
import { useAuthContext } from "../../../context/authContext";
import useFirstRowFit from "../../../hooks/useFirstRowFit";
import useClickOutside from "../../../hooks/useClickOutside";
import GearSortSelect from "./gearSortSelect";
import GearChip from "./gearChip";
import "./gearFilters.css";

export type GearSort = "newest" | "oldest" | "name";

export interface GearFilterState {
    search: string;
    sort: GearSort;
    kinds: string[];
    conditions: string[];
    statuses: string[];
    safety: string[];
}

export const emptyGearFilters: GearFilterState = {
    search: "",
    sort: "newest",
    kinds: [],
    conditions: [],
    statuses: [],
    safety: [],
}

export function hasActiveFilters(filters: GearFilterState) {
    return filters.search.trim() !== ""
        || filters.kinds.length > 0
        || filters.conditions.length > 0
        || filters.statuses.length > 0
        || filters.safety.length > 0;
}

type GearFilterGroup = "kinds" | "conditions" | "statuses" | "safety";

interface GearFilterOption {
    value: string;
    label: string;
}

interface GearFiltersProps {
    filters: GearFilterState;
    onChange: (filters: GearFilterState) => void;
    resultCount: number;
    totalCount: number;
    children?: React.ReactNode;
}

const groupTitles: Record<GearFilterGroup, string> = {
    kinds: "Kind",
    conditions: "Condition",
    statuses: "Status",
    safety: "Safety",
}

const safetyOptions: GearFilterOption[] = [
    { value: "safe", label: "Safe" },
    { value: "dangerous", label: "Dangerous" },
];

const sortOptions = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "name", label: "Name (A-Z)" },
]

function toOptions(labels: Record<string, string>): GearFilterOption[] {
    return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

function GearFilters({ filters, onChange, resultCount, totalCount, children }: GearFiltersProps) {
    const { user } = useAuthContext();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const chipListRef = useRef<HTMLDivElement>(null);

    const statusOptions: GearFilterOption[] = [
        { value: "available", label: "Available" },
        { value: "onLoan", label: "On loan" },
        ...(user?.quartermaster ? [{ value: "retired", label: "Retired" }] : []),
    ];

    const groupOptions: Record<GearFilterGroup, GearFilterOption[]> = {
        kinds: toOptions(gearKindLabels),
        conditions: toOptions(gearConditionLabels),
        statuses: statusOptions,
        safety: safetyOptions,
    }

    const groups = Object.keys(groupTitles) as GearFilterGroup[];

    const activeChips = groups.flatMap((group) =>
        filters[group].map((value) => ({
            group,
            value,
            label: groupOptions[group].find((option) => option.value === value)?.label ?? value,
        }))
    );

    const firstRowCount = useFirstRowFit(chipListRef, activeChips.length);
    const hiddenChipCount = activeChips.length - firstRowCount;

    useClickOutside(dropdownRef, isOpen, () => setIsOpen(false));

    function toggleOption(group: GearFilterGroup, value: string) {
        const current = filters[group];
        const next = current.includes(value)
            ? current.filter((item) => item !== value)
            : [...current, value];
        onChange({ ...filters, [group]: next });
    }

    function clearAll() {
        onChange({...emptyGearFilters, search: filters.search, sort: filters.sort});
    }

    return (
        <section className="gear-filters" aria-label="Filter gear">
            <div className="gear-filters-bar">
                <div className="gear-search">
                    <Search size={16} strokeWidth={1.8} aria-hidden="true" />
                    <input type="search" value={filters.search} onChange={(event) => onChange({ ...filters, search: event.target.value })}
                        placeholder="Search by name..."
                        aria-label="Search gear by name" />
                </div>

                <div className="gear-filter-dropdown" ref={dropdownRef}>
                    <button type="button" className={`gear-filter-toggle ${activeChips.length > 0 ? "is-active" : ""}`} onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen}>
                        <SlidersHorizontal size={15} strokeWidth={1.8} aria-hidden="true" />
                        <span>Filters</span>
                        {activeChips.length > 0 && (
                            <span className="gear-filter-count">{activeChips.length}</span>
                        )}
                    </button>

                    {isOpen && (
                        <div className="gear-filter-panel">
                            {groups.map((group) => (
                                <fieldset key={group} className="gear-filter-group">
                                    <legend>{groupTitles[group]}</legend>
                                    <div className="gear-filter-options">
                                        {groupOptions[group].map(({ value, label }) => {
                                            const isSelected = filters[group].includes(value);
                                            return (
                                                <GearChip key={value}
                                                    label={label}
                                                    selected={isSelected}
                                                    icon={isSelected ? "remove" : "add"}
                                                    onClick={() => toggleOption(group, value)}
                                                />                                            )
                                        })}
                                    </div>
                                </fieldset>
                            ))}

                            <div className="gear-filter-panel-actions">
                                <button type="button" className="gear-filter-link" onClick={clearAll} disabled={activeChips.length === 0}>
                                    Clear all
                                </button>
                                <button type="button" className="gear-filter-apply" onClick={() => setIsOpen(false)}>
                                    Show {resultCount} {resultCount === 1 ? "result" : "results"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <GearSortSelect value={filters.sort} options={sortOptions} onChange={(sort) => onChange({ ...filters, sort: sort as GearSort })} />

                <div className="gear-filters-bar-end">
                    <span className="gear-filter-summary">{resultCount} of {totalCount} items</span>
                    {children}
                </div>
            </div>

            {activeChips.length > 0 && (
                <div className="gear-active-filters">
                    <div className="gear-active-filters-list" ref={chipListRef}>
                        {activeChips.map(({ group, value, label }) => (
                            <GearChip
                                key={`${group}-${value}`}
                                label={`${groupTitles[group]}: ${label}`}
                                selected
                                icon="remove"
                                onClick={() => toggleOption(group, value)}
                                ariaLabel={`Remove filter ${groupTitles[group]}: ${label}`}
                            />
                        ))}
                    </div>
                    <span className={`gear-active-filters-more ${hiddenChipCount === 0 ? "is-hidden" : ""}`}>   
                        <GearChip
                            label={`+${hiddenChipCount} more`}
                            onClick={() => setIsOpen(true)}
                            ariaLabel={`Show ${hiddenChipCount} more active filters`}
                        />
                    </span>

                    <button type="button" className="gear-filter-link gear-active-filters-clear" onClick={clearAll}>
                        Clear all
                    </button>
                </div>
            )}
        </section>
    )
}

export default GearFilters;
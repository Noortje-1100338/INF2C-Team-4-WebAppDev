import Button from "../components/ui/button/button";
import Modal from "../components/ui/modal/modal";
import GearForm from "../components/armory/gearForm";
import useModal from "../hooks/useModal";
import "./armoryPage.css";
import GearGrid from "../components/armory/gearGrid";
import GearFilters, { emptyGearFilters, hasActiveFilters, type GearFilterState } from "../components/armory/filter/gearFilters"
import { Grid2x2, List } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { getGearItems, type GearItem } from "../services/gearRepository";
import { useAuthContext } from "../context/authContext";

const viewModeStorageKey = "armory-view-mode";

function ArmoryPage() {
  const [items, setItems] = useState<GearItem[]>([]);
  const [filters, setFilters] = useState<GearFilterState>(emptyGearFilters);
  const { user } = useAuthContext();

  useEffect(() => {
    getGearItems().then(setItems);
  }, []);

  const visibleItems = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (search !== "" && !item.name.toLowerCase().includes(search)) return false;
      if (filters.kinds.length > 0 && !filters.kinds.includes(item.kind)) return false;
      if (filters.conditions.length > 0 && !filters.conditions.includes(item.condition)) return false;
      
      if (filters.statuses.length > 0) {
        const status = item.retired ? "retired" : item.loanedTo !== null ? "onloan" : "available";
        if(!filters.statuses.includes(status)) return false;
      }
      if (filters.safety.length > 0 && !filters.safety.includes(item.dangerous ? "dangerous" : "safe")) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      if (filters.sort === "name") return a.name.localeCompare(b.name, "en");
      return filters.sort === "oldest" ? a.id - b.id : b.id - a.id;
    });
  }, [items, filters]);

  const [viewMode, setViewMode] = useState<"grid" | "list">(() => {
    if (window.matchMedia("(max-width: 860px)").matches) {
      return "grid";
    }

    const savedViewMode = localStorage.getItem(viewModeStorageKey);

    return savedViewMode === "list" ? "list" : "grid";
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 860px)");
    function handleScreenChange() {
      if (mediaQuery.matches) {
        setViewMode("grid");
      }
    }

    handleScreenChange();
    mediaQuery.addEventListener("change", handleScreenChange);

    return () => {
      mediaQuery.removeEventListener("change", handleScreenChange);
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(viewModeStorageKey, viewMode);
  }, [viewMode]);

  const {
    isOpen,
    openModal,
    closeModal,
  } = useModal();
  return (
    <main className="armory-page">
      <header className="armory-header">
          <p className="modal-eyebrow">Armory</p>
          <div className="armory-title-row">
            <h1>Gear</h1>
            <div className="armory-actions">
              {user?.quartermaster && (
                <Button onClick={openModal}>
                  Add gear
                </Button>
              )}
          </div>
        </div>
      </header>
      <GearFilters
        filters={filters}
        onChange={setFilters}
        resultCount={visibleItems.length}
        totalCount={items.length}
      >
        <div className="gear-view-buttons">
          <button className={`gear-view-button ${viewMode === "grid" ? "gear-view-button-active" : ""}`} type="button" aria-label="Grid view" aria-pressed={viewMode === "grid"} onClick={() => setViewMode("grid")}>
                <Grid2x2 size={20} strokeWidth={1.8} />
          </button>
          <button className={`gear-view-button ${viewMode === "list" ? "gear-view-button-active" : ""}`} type="button" aria-label="List view" aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")}>
                <List size={20} strokeWidth={1.8} />
          </button>
        </div>
     </GearFilters>
      <GearGrid items={visibleItems} viewMode={viewMode} isFiltered={hasActiveFilters(filters)} onClearFilters={() => setFilters(emptyGearFilters)} />
      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        eyebrow="Gear"
        title="Add gear"
      >
        <GearForm onCancel={closeModal} onSaved={(newItem) => { setItems((prev) => [...prev, newItem]); closeModal(); }} />
      </Modal>
    </main>
  )
}

export default ArmoryPage;
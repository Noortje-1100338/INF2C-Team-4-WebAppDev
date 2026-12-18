import "./archivePage.css"
import { useMemo, useState } from "react"
import Button from "../components/ui/button/button"
import Modal from "../components/ui/modal/modal"
import ReportsForm from "../components/archive/reportsForm"
import { Link } from "react-router";
import { Pencil, Trash2 } from "lucide-react"
import type { Report } from "../components/archive/reports"
import { useFetch } from "../hooks/useFetch"
import { useAuthContext } from "../context/authContext"
import ReportFilters, { emptyReportFilters, hasActiveReportFilters, type ReportFilterState} from "../components/archive/reportFilters"
import {
  getReports,
  createReport,
  updateReport,
  deleteReport,
  fileReport,
  type NewReport,
} from "../services/reportRepository"
import { getRegions, getCreatures } from "../services/lookupRepository"

function ArchivePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const [deletingReport, setDeletingReport] = useState<Report | null>(null);

  const [saveError, setSaveError] = useState<string | null>(null);
  const { user } = useAuthContext();
  const [filters, setFilters] = useState<ReportFilterState>(emptyReportFilters);


  const {
    data: reports,
    loading,
    error,
    setData: setReports,
  } = useFetch(
    () => 
      getReports({
        search: filters.search,
        regionId: filters.regionId ?? undefined,
        creatureId: filters.creatureId ?? undefined,
        status: filters.status ?? undefined,
      }), 
    [filters.search, filters.regionId, filters.creatureId, filters.status],
  );

  const { data: regions } = useFetch(getRegions, []);
  const {data: creatures } = useFetch(getCreatures, []);

  const visibleReports = useMemo(() => {
    return [...(reports ?? [])].sort((a, b) =>
      filters.sort === "oldest"
        ? a.departureDate.localeCompare(b.departureDate)
        : b.departureDate.localeCompare(a.departureDate)
    );
  }, [reports, filters.sort]);

  function openCreateModal() {
    setEditingReport(null);
    setSaveError(null);
    setIsOpen(true);
  }

  function openEditModal(report: Report) {
    setEditingReport(report);
    setSaveError(null);
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
    setEditingReport(null);
  }

  async function handleSaveReport(values: NewReport) {
    try {
      if (editingReport) {
        const updated = await updateReport(editingReport.id, values);
        setReports((reports ?? []).map((report) =>
          report.id === updated.id ? updated : report
        ));
      } else {
        const created = await createReport(values);
        setReports([created, ...(reports ?? [])]);
      }
      setSaveError(null);
      closeModal();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Saving the report failed",
      );
    }
  }

  async function handleConfirmDelete() {
    if (!deletingReport) return;
    try {
      await deleteReport(deletingReport.id);
      setReports((reports ?? []).filter((report) => report.id !== deletingReport.id));
      setSaveError(null);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Deleting the report failed",
      );
    } finally {
      setDeletingReport(null);
    }
  }


  async function handleFileReport(id: number) {
    try {
      const filed = await fileReport(id);
      setReports((reports ?? []).map((report) =>
        report.id === filed.id ? filed : report
      ));
      setSaveError(null);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Filing the report failed"
      );
    }
  }

  if (loading && reports === null) {
    return <p> Loading reports...</p>;
  }

  if (error && reports === null) {
    return <p>{error}</p>
  }

  return (
    <main className="archive-page">
      <header className="archive-page-header">
        <div>
          <h1>Archive</h1>
          <p>Your Reports</p>
        </div>

        <Button onClick={openCreateModal}>
          Add Report
        </Button>
      </header>

      <ReportFilters
        filters={filters}
        onChange={setFilters}
        regions={regions ?? []}
        creatures={creatures ?? []}
        resultCount={visibleReports.length}
      />

      {error && <p className="archive-error">{error}</p>}

      {saveError && !isOpen && <p className="archive-error">{saveError}</p>}

      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        eyebrow="Archive"
        title={editingReport ? "Edit report" : "Add report"}
      >
        {saveError && <p className="archive-error">{saveError}</p>}
        <ReportsForm
          key={editingReport?.id ?? "new"}
          report={editingReport ?? undefined}
          onCancel={closeModal}
          onSaved={handleSaveReport}
        />
      </Modal>

      <Modal
        isOpen={deletingReport !== null}
        onClose={() => setDeletingReport(null)}
        eyebrow="Archive"
        title="Delete report?"

      >
        <p className="confirm-text">
          Are you sure you want to delete this draft? This can't be undone.
        </p>
        <div className="modal-actions">
          <Button variant="danger" onClick={handleConfirmDelete}>
            Delete
          </Button>
          <Button variant="secondary" onClick={() => setDeletingReport(null)}>
            Cancel
          </Button>
        </div>
      </Modal>

      {visibleReports.length === 0 && (
        <p className="archive-empty">
          {hasActiveReportFilters(filters) ? "No reports match these filters." : "No reports yet."}
        </p>
      )}

      <div className="reports">
        {visibleReports.map((report) => {
          const isMine = report.writerId === user?.id;
          const canChange = isMine && report.status === "draft";
        
          return (
            <div className="report-card" key={report.id}>
              <div className="report-card-header">
                <h3>
                  <Link
                  to={`/archive/${report.id}`}
                  className="report-card-link"
                >
                  {report.description}
                </Link>
              </h3>

              {canChange && (
                <div className="report-card-actions">
                  <button
                    type="button"
                    className="report-icon-button"
                    onClick={() => openEditModal(report)}
                    aria-label="Edit Report"
                    title="Edit"
                  >
                      <Pencil size={15} strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      className="report-icon-button report-icon-button--danger"
                      onClick={() => setDeletingReport(report)}
                      aria-label="Delete Report"
                      title="Delete"
                    >
                      <Trash2 size={15} strokeWidth={1.8} />
                    </button>
                </div>
              )}
            </div>

            <div className="report-card-details">
              <p>Written by: {isMine ? "You" : report.writtenBy}</p>
              <p>Region: {report.region}</p>
              <p>Departure: {report.departureDate}</p>
            </div>

            <div className="report-card-footer">
              <span className={`report-status report-status-${report.status}`}>
                {report.status}
              </span>
              
              {canChange && (
                <Button
                className="file-report-button"
                onClick={() => handleFileReport(report.id)}
              >
                File report
              </Button>
            )}
              </div>
            </div>
          );
        })}
    </div>
    </main>
  );
}

export default ArchivePage;
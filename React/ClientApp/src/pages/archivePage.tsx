import "./archivePage.css"
import { useState } from "react"
import Button from "../components/ui/button/button"
import Modal from "../components/ui/modal/modal"
import ReportsForm from "../components/archive/reportsForm"
import { Link } from "react-router";
import { useFetch } from "../hooks/useFetch"
import { useAuthContext } from "../context/authContext"
import {
  getReports,
  createReport,
  fileReport,
  type NewReport,
} from "../services/reportRepository"

function ArchivePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const { user } = useAuthContext();


  const {
    data: reports,
    loading,
    error,
    setData: setReports,
  } = useFetch(getReports, []);

  function openModal() {
    setSaveError(null);
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }

  async function handleSaveReport(values: NewReport) {
    try {
      const created = await createReport(values);
      setReports([created, ...(reports ?? [])]);
      setSaveError(null);
      closeModal();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Rapport opslaan mislukt",
      );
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
        err instanceof Error ? err.message : "Rapport filen mislukt."
      );
    }
  }

  if (loading) {
    return <p> Rapporten laden...</p>;
  }

  if (error) {
    return <p>{error}</p>
  }

  return (
    <main className="archive-page">
      <header className="archive-page-header">
        <div>
          <h1>Archive</h1>
          <p>Your Reports</p>
        </div>

        <Button onClick={openModal}>
          Add Report
        </Button>
      </header>

      {saveError && <p className="archive-error">{saveError}</p>}

      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        eyebrow="Archive"
        title="Report toevoegen"
      >
        {saveError && <p className="archive-error">{saveError}</p>}
        <ReportsForm
          onCancel={closeModal}
          onSaved={handleSaveReport}
        />
      </Modal>

      <div className="reports">
        {(reports ?? []).map((report) => {
          const isMine = report.writerId === user?.id;

          return (
            <div className="report-card" key={report.id}>
              <h3>
                <Link
                  to={`/archive/${report.id}`}
                  className="report-card-link"
                >
                  {report.description}
                </Link>
              </h3>

              <div className="report-card-details">
                <p>Written by: {isMine ? "You" : report.writtenBy}</p>
                <p>Region: {report.region}</p>
                <p>Departure: {report.departureDate}</p>
              </div>

              <div className="report-card-footer">
                <span className={`report-status report-status-${report.status}`}>
                  {report.status}
                </span>

                {report.status === "draft" && isMine && (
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
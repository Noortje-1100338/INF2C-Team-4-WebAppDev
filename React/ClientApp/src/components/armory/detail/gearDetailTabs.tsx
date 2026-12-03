import { useEffect, useState } from "react";
import { BookOpen, Check, Clock3 } from "lucide-react";
import { getLoansForGear, getLoanPolicy, type Loan } from "../../../services/loanRepository";
import type { GearItem } from "../../../services/gearRepository"; 
import "./gearDetailTabs.css";

type GearDetailTab = "history" | "conditions"

interface GearDetailTabsProps {
    gear: GearItem;
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
}

function GearDetailTabs({ gear }: GearDetailTabsProps) {
    const [activeTab, setActiveTab] = useState<GearDetailTab>("history");
    const [loans, setLoans] = useState<Loan[]>([]);
    const [maxLoanDays, setMaxLoanDays] = useState<number | null>(null);

    useEffect(() => {
        getLoansForGear(gear.id).then(setLoans).catch(() => setLoans([]));
    }, [gear.id, gear.activeLoanId]);

    useEffect(() => {
        getLoanPolicy().then((policy) => setMaxLoanDays(policy.maxLoanDays)).catch(() => {});
    }, []);

    const lastReturned = loans.find((loan) => loan.returnedAt !== null) ?? null;


    return (
        <section className="gear-detail-tabs" aria-label="Extra informatie">
            <div className="gear-detail-tab-list" role="tablist">
                <button type="button" className={`gear-detail-tab ${activeTab === "history" ? "is-active" : ""}`} role="tab" aria-selected={activeTab === "history"} onClick={() => setActiveTab("history")}>
                    <Clock3 size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>Uitleengeschiedenis</span>
                </button>

                <button type="button" className={`gear-detail-tab ${activeTab === "conditions" ? "is-active" : ""}`} role="tab" aria-selected={activeTab === "conditions"} onClick={() => setActiveTab("conditions")}>
                    <BookOpen size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>Uitleenvoorwaarden</span>
                
                </button>
            </div>

            {activeTab === "history" ? (
                <div className="gear-detail-tab-panel" role="tabpanel">
                    <div className="gear-detail-history-header">
                        <div className="gear-detail-history-return">
                            <h3>Laatste teruggebracht</h3>
                            <p className="gear-detail-history-meta">
                                {lastReturned
                                    ? `${lastReturned.memberName} · ${formatDate(lastReturned.returnedAt!)}`
                                    : "Deze uitrusting is nog nooit teruggebracht"}
                            </p>

                            <h3>Toestand bij terugkomst</h3>
                            <p>{lastReturned ? lastReturned.conditionNote : "Er is nog geen retournotitie vastgelegd"}</p>
                        </div>

                        <div className="gear-detail-history-list">
                            <div className="gear-detail-history-heading">
                                <h3>Eerdere uitleningen</h3>
                                <span>{loans.length} {loans.length === 1 ? "uitlening" : "uitleningen"}</span>
                            </div>
                            {loans.length === 0 ? (
                                <p className="gear-detail-history-state">
                                    <Clock3 size={14} strokeWidth={1.6} aria-hidden="true" />
                                    <span>Er zijn nog geen uitleningen</span>
                                </p>
                            ) : (
                                <ul className="gear-detail-history-items">
                                    {loans.map((loan) => (
                                        <li key={loan.id} className="gear-detail-history-item">
                                            <span>{loan.memberName}</span>
                                            <span className="gear-detail-history-meta">
                                                {formatDate(loan.startDate)} - {loan.returnedAt ? formatDate(loan.returnedAt) : "Nog in gebruik"}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="gear-detail-tab-panel" role="tabpanel">
                    <div className="gear-detail-condition-list">
                        <p> <Check size={14} strokeWidth={1.8} aria-hidden="true" />
                            {gear.dangerous
                                ? "Deze uitrusting is gevaarlijk: Alleen getrained leden mogen mogen hem lenen"
                                : "Deze uitrusting is veilig: Alle leden mogen hem lenen"}
                        </p>
                        <p>
                            <Check size={14} strokeWidth={1.8} aria-hidden="true" />
                            {maxLoanDays === null
                                ? "De maximale uitleenperiode wordt bepaald door de gilde "
                                : `Je mag dez uitrusting ${maxLoanDays} dagen lenen`}
                        </p>
                        <p>
                            <Check size={14} strokeWidth={1.8} aria-hidden="true" />
                            Retour word vastgelegd door de lener of kwartiermeester
                        </p>
                        <p>
                            <Check size={14} strokeWidth={1.8} aria-hidden="true" />
                            Bij het inleveren schrijf je een notitie over de toestand
                        </p>
                    </div>
                </div>
            )}
        </section>
    )
}

export default GearDetailTabs;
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
    return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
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
        <section className="gear-detail-tabs" aria-label="Extra information">
            <div className="gear-detail-tab-list" role="tablist">
                <button type="button" className={`gear-detail-tab ${activeTab === "history" ? "is-active" : ""}`} role="tab" aria-selected={activeTab === "history"} onClick={() => setActiveTab("history")}>
                    <Clock3 size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>Loan history</span>
                </button>

                <button type="button" className={`gear-detail-tab ${activeTab === "conditions" ? "is-active" : ""}`} role="tab" aria-selected={activeTab === "conditions"} onClick={() => setActiveTab("conditions")}>
                    <BookOpen size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>Loan conditions</span>
                
                </button>
            </div>

            {activeTab === "history" ? (
                <div className="gear-detail-tab-panel" role="tabpanel">
                    <div className="gear-detail-history-header">
                        <div className="gear-detail-history-return">
                            <h3>Last returned</h3>
                            <p className="gear-detail-history-meta">
                                {lastReturned
                                    ? `${lastReturned.memberName} · ${formatDate(lastReturned.returnedAt!)}`
                                    : "This gear has never been returned"}
                            </p>

                            <h3>Condition on return</h3>
                            <p>{lastReturned ? lastReturned.conditionNote : "No return note has been recorded yet"}</p>
                        </div>

                        <div className="gear-detail-history-list">
                            <div className="gear-detail-history-heading">
                                <h3>Previous loans</h3>
                                <span>{loans.length} {loans.length === 1 ? "loan" : "loans"}</span>
                            </div>
                            {loans.length === 0 ? (
                                <p className="gear-detail-history-state">
                                    <Clock3 size={14} strokeWidth={1.6} aria-hidden="true" />
                                    <span>There are no previous loans</span>
                                </p>
                            ) : (
                                <ul className="gear-detail-history-items">
                                    {loans.map((loan) => (
                                        <li key={loan.id} className="gear-detail-history-item">
                                            <span>{loan.memberName}</span>
                                            <span className="gear-detail-history-meta">
                                                {formatDate(loan.startDate)} - {loan.returnedAt ? formatDate(loan.returnedAt) : "Still in use"}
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
                                ? "This gear is dangerous: Only trained members may borrow it"
                                : "This gear is safe: All members may borrow it"}
                        </p>
                        <p>
                            <Check size={14} strokeWidth={1.8} aria-hidden="true" />
                            {maxLoanDays === null
                                ? "The maximum loan period is determined by the guild"
                                : `You may borrow this gear for ${maxLoanDays} days`}
                        </p>
                        <p>
                            <Check size={14} strokeWidth={1.8} aria-hidden="true" />
                            The return is recorded by the borrower or the quartermaster.
                        </p>
                        <p>
                            <Check size={14} strokeWidth={1.8} aria-hidden="true" />
                            When returning the gear, please write a note about its condition.
                        </p>
                    </div>
                </div>
            )}
        </section>
    )
}

export default GearDetailTabs;
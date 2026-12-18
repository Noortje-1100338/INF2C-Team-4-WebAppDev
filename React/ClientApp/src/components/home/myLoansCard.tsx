import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Swords, TriangleAlert, ChevronRight, Package } from "lucide-react";
import { getMyLoans, type Loan } from "../../services/loanRepository";
import "./myLoansCard.css";

function daysUntil(dateValue: string) {
    const due = new Date(dateValue);
    const today = new Date();
    due.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return Math.round((due.getTime() - today.getTime()) / 86400000);
}

function dueLabel(days: number) {
    if (days === 0) return "Due today";
    const count = Math.abs(days);
    const unit = count === 1 ? "day" : "days";
    return days < 0 ? `${count} ${unit} overdue` : `${count} ${unit} left`;
}

function toneFor(days: number) {
    if (days < 0) return "is-overdue";
    if (days <= 3) return "is-soon";
    return "";
}

function formatDay(dateValue: string) {
    return new Date(dateValue).toLocaleDateString("en-GB", { day: "numeric", month: "long"});
}
function MyLoansCard() {
    const [loans, setLoans] = useState<Loan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    useEffect(() => {
        getMyLoans()
            .then(setLoans)
            .catch(() => setHasError(true))
            .finally(() => setIsLoading(false));
    }, []);

    const hasOverdue = loans.some((loan) => daysUntil(loan.dueDate) < 0);

    return (
        <section className={`home-card ${hasOverdue ? "home-card--alert" : ""}`}>
            <header className="home-card-header"> 
                <Swords size={17} strokeWidth={1.8} className="home-card-icon" aria-hidden="true"></Swords>
                <h2>My loans</h2>
                <span className="home-card-count">{String(loans.length).padStart(2, "0")}</span>
            </header>

            {isLoading && <p className="home-card-empty">Looking in the armoury...</p>}

            {!isLoading && hasError && (
                <p className="home-card-empty">The armoury did not answer. Try again later. </p>
            )}

            {!isLoading && !hasError && loans.length === 0 && (
                <p className="home-card-empty">You have no gear out at the moment.</p>
            )}

            {!isLoading && !hasError && loans.length > 0 && (
                <ul className="loan-list">
                    {loans.map((loan) => {
                        const days = daysUntil(loan.dueDate);
                        return (
                            <li key={loan.id}>
                                <Link className="loan-row" to={`/armory/${loan.gearId}`}>
                                    <span className="loan-thumb">
                                        {loan.gearImageUrl
                                            ? <img src={loan.gearImageUrl} alt="" />
                                            : <Package size={18} strokeWidth={1.8} aria-hidden="true" />}
                                    </span>

                                    <span className="loan-info">
                                        <span className="loan-name">{loan.gearName}</span>
                                        <span className="loan-meta">
                                            {formatDay(loan.dueDate)}
                                            <span aria-hidden="true"> · </span>
                                            <span className={`loan-days ${toneFor(days)}`}>{dueLabel(days)}</span>
                                        </span>
                                        {days < 0 && (
                                            <span className="loan-warning">
                                                <TriangleAlert size={12} strokeWidth={1.8} aria-hidden="true" />
                                                Return it to borrow again
                                            </span>
                                        )}
                                    </span>
                                    <ChevronRight className="loan-chevron" size={16} strokeWidth={1.8} aria-hidden="true" />
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            )}
        </section>
    )
}

export default MyLoansCard;
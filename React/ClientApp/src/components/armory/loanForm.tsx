import { useState, useEffect } from "react";
import Button from "../ui/button/button";
import { createLoan, getLoanPolicy, type Loan } from "../../services/loanRepository";
import useToast from "../../hooks/useToast";
import "./gearForm.css"

interface LoanFormProps {
    gearId: number;
    onCancel: () => void;
    onLoaned: (loan: Loan) => void;
}

function LoanForm({ gearId, onCancel, onLoaned }: LoanFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { showToast } = useToast();
    const [dueDate, setDueDate] = useState<string | null>(null);

    useEffect(() => {
        getLoanPolicy()
            .then(policy => {
                const date = new Date();
                date.setDate(date.getDate() + policy.maxLoanDays);
                setDueDate(date.toLocaleDateString("en-GB", { day: "numeric", month: "long" }));
            })
            .catch(() => setDueDate(null));
    }, []);
    
    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        try {
            setIsLoading(true);
            const loan = await createLoan({
                gearId,
            });
            showToast({ type: "success", title: "Gear borrowed"});
            onLoaned(loan);
        } catch (error) {
            showToast({ type: "error", title: "Borrowing failed", message: error instanceof Error ? error.message : undefined})
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <form className="gear-form" onSubmit={handleSubmit}>
            <p className="form-help">
                {dueDate ? `You are borrowing this gear until ${dueDate}. Please return it on time.`
                : "You are borrowing this gear according to the guild's standard loan period."}
            </p>

            <div className="modal-actions">
                <Button type="submit" loading={isLoading}>Borrow</Button>
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
            </div>
        </form>
    )
}

export default LoanForm;

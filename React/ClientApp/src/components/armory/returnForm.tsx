import { useState } from "react";
import Button from "../ui/button/button";
import { returnLoan, type Loan } from "../../services/loanRepository";
import useToast from "../../hooks/useToast";
import { gearConditionLabels } from "../../constants/gearLabels";
import "./gearForm.css";

interface ReturnFormProps {
    loanId: number;
    currentCondition: string;
    onCancel: () => void;
    onReturned: (loan: Loan) => void;
}

const conditions = Object.entries(gearConditionLabels).map(([value, label]) => ({ value, label }));

function ReturnForm({ loanId, currentCondition, onCancel, onReturned }: ReturnFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { showToast } = useToast();

    const currentIndex = conditions.findIndex((item) => item.value === currentCondition);
    const availableConditions = conditions.slice(Math.max(currentIndex, 0));

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);

        try {
            setIsLoading(true);
            const loan = await returnLoan(loanId, String(formData.get("conditionNote")).trim(), String(formData.get("condition")), );
            showToast({ type: "success", title: "Gear returned"});
            onReturned(loan);
        } catch (error) {
            showToast({ type: "error", title: "Returning gear failed", message: error instanceof Error ? error.message : undefined });
        } finally {
            setIsLoading(false);
        }
    }

    return (

        <form className="gear-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="condition">Condition of the gear</label>
                <select id="condition" name="condition" defaultValue={currentCondition} required>
                    {availableConditions.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
                <p className="form-help">Select the condition of the gear on return.</p>
            </div>
            <div className="form-group">
                <label htmlFor="conditionNote">Note for the next member</label>
                <textarea id="conditionNote" name="conditionNote" placeholder="For example: tip of the sword is broken" required></textarea>
                <p className="form-help">This note is for the next member who will borrow the gear.</p>
            </div>

            <div className="modal-actions">
                <Button type="submit" loading={isLoading}>Return</Button>
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
            </div>
        </form>
    )
}

export default ReturnForm;
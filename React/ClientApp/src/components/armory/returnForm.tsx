import { useState } from "react";
import Button from "../ui/button/button";
import { returnLoan, type Loan } from "../../services/loanRepository";
import useToast from "../../hooks/useToast";
import "./gearForm.css";

interface ReturnFormProps {
    loanId: number;
    currentCondition: string;
    onCancel: () => void;
    onReturned: (loan: Loan) => void;
}

const conditions = [
    { value: "new", label: "Nieuw" },
    { value: "good", label: "Goed" },
    { value: "worn", label: "Versleten" },
    { value: "damaged", label: "Beschadigd" },
]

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
            showToast({ type: "success", title: "Uitrusting ingeleverd"  });
            onReturned(loan);
        } catch (error) {
            showToast({ type: "error", title: "Inleveren mislukt", message: error instanceof Error ? error.message : undefined });
        } finally {
            setIsLoading(false);
        }
    }

    return (

        <form className="gear-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="condition">Toestand van de uitrusting</label>
                <select id="condition" name="condition" defaultValue={currentCondition} required>
                    {availableConditions.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
                <p className="form-help">Selecteer de toestand van de uitrusting bij het inleveren.</p>
            </div>
            <div className="form-group">
                <label htmlFor="conditionNote">Notitie voor het volgende lid</label>
                <textarea id="conditionNote" name="conditionNote" placeholder="Bijvoorbeeld: punt van zwart kapot" required></textarea>
                <p className="form-help">Deze notitie is voor het volgende lid dat de uitrusting leent.</p>
            </div>

            <div className="modal-actions">
                <Button type="submit" loading={isLoading}>Inleveren</Button>
                <Button type="button" variant="secondary" onClick={onCancel}>Annuleren</Button>
            </div>
        </form>
    )
}

export default ReturnForm;
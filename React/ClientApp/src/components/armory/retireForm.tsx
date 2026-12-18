import { useState } from "react";
import Button from "../ui/button/button";
import { retireGearItem, type GearItem } from "../../services/gearRepository";
import useToast from "../../hooks/useToast";
import "./gearForm.css";

interface RetireFormProps {
    gearId: number;
    gearName: string;
    onCancel: () => void;
    onRetired: (gear: GearItem) => void;
}

function RetireForm({ gearId, gearName, onCancel, onRetired }: RetireFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { showToast } = useToast();

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            setIsLoading(true);
            const gear = await retireGearItem(gearId);
            showToast({ type: "success", title: "Gear retired"});
            onRetired(gear);
        } catch (error) {
            showToast({ type: "error", title: "Retiring gear failed", message: error instanceof Error ? error.message : undefined});
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <form className="gear-form" onSubmit={handleSubmit}>
            <p>You are about to retire <strong>{gearName}</strong>.
            The gear will be removed from the members' overview and can no longer be borrowed. This cannot be undone.</p>

            <div className="modal-actions">
                <Button type="submit" variant="danger" loading={isLoading}>Retire gear</Button>
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
            </div>
        </form>
    )
}

export default RetireForm;
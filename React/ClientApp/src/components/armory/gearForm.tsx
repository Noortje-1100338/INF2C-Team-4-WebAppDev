import Button from "../ui/button/button";
import { saveGearItem, type GearItem } from "../../services/gearRepository";
import "./gearForm.css";
import { gearKindLabels, gearConditionLabels } from "../../constants/gearLabels";
import { useState } from "react";
import useToast from "../../hooks/useToast";

interface GearFormProps {
    onCancel: () => void;
    onSaved: (item: GearItem) => void;
}

function GearForm({ onCancel, onSaved }: GearFormProps) {
    const [ imageUrl, setImageUrl ] = useState<string | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);
    const {showToast } = useToast();

    function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setImageUrl(reader.result as string);
        reader.readAsDataURL(file);
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        try {
            setIsLoading(true);
            const saved = await saveGearItem({
                name: String(formData.get("name")).trim(),
                kind: String(formData.get("kind")),
                condition: String(formData.get("condition")),
                description: String(formData.get("description")).trim(),
                dangerous: formData.get("dangerous") === "on",
                imageUrl
            });
            onSaved(saved);
            showToast({ type: "success", title: "Gear added"});
            form.reset();
            setImageUrl(undefined);
        } catch {
            showToast({ type: "error", title: "Something went wrong", message: "Saving the gear failed. Please try again."});
        } finally {
            setIsLoading(false);
        }

    }

    return (
        <form className="gear-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="gearName">Name</label>
                <input type="text" id="gearName" name="name" placeholder="Name of the gear" required />
            </div>
            <div className="form-group">
                <label htmlFor="gearDescription">Description</label>
                <textarea id="gearDescription" name="description" placeholder="Description of the gear" required></textarea>
            </div>
            <div className="form-group">
                <label htmlFor="gearKind">Kind</label>
                <select id="gearKind" name="kind" defaultValue="" required>
                    <option value="">Choose a kind</option>
                    {Object.entries(gearKindLabels).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="gearCondition">Condition</label>
                <select id="gearCondition" name="condition" defaultValue="" required>
                    <option value="">Choose a condition</option>
                    {Object.entries(gearConditionLabels).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="gearImage">Image</label>
                <input type="file" id="gearImage" name="image" accept="image/*" onChange={handleImageChange} />
                {imageUrl && <img src={imageUrl} alt="Preview" className="image-preview" />}
            </div>

            <fieldset className="checkbox-group">
                <legend>Properties</legend>

                <label className="checkbox-option" htmlFor="gearDangerous">
                    <input type="checkbox" id="gearDangerous" name="dangerous" />
                    Dangerous gear
                </label>
                <p className="form-help">
                    Dangerous gear can only be lent to trained members.
                </p>
            </fieldset>
            <div className="modal-actions">
                <Button type="submit" loading={isLoading}>Save</Button>
                <Button type ="button" variant="secondary" onClick={onCancel}>Cancel</Button>
            </div>
        </form>
    )
}

export default GearForm;
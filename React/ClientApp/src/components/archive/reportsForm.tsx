import type React from "react";
import { useState } from "react";
import Button from "../ui/button/button"
import "../archive/reportsForm.css"
import type { NewReport } from "../../services/reportRepository";
import type { Report } from "./reports";
import { getRegions, getCreatures } from "../../services/lookupRepository";
import { useFetch } from "../../hooks/useFetch";


interface EncounterRow {
    key: string;
    creatureId: string;
    outcome: string;
}

interface ReportsFormProps {
    report?: Report;
    onCancel: () => void;
    onSaved: (values: NewReport) => void;
}

function ReportsForm({ report, onCancel, onSaved}: ReportsFormProps) {
    const [regionId, setRegionId] = useState(report ? String(report.regionId) : "");
    const [encounters, setEncounters] = useState<EncounterRow[]>(
        (report?.encounters ?? []).map((encounter) => ({
            key: crypto.randomUUID(),
            creatureId: String(encounter.creatureId),
            outcome: encounter.outcome,
        }))
    );
    const [newEncounterKey, setNewEncounterKey] = useState<string | null>(null);
    const { data: regions} = useFetch(getRegions, []);
    const { data: creatures } = useFetch(getCreatures, []);

    function addEncounter() {
        const key = crypto.randomUUID();
        setNewEncounterKey(key);
        setEncounters((currentEncounters) => [
            ...currentEncounters,
            {
                key,
                creatureId: "",
                outcome: "",
            },
        ]);
    }

    function updateEncounter(key: string, field: "creatureId" | "outcome", value: string)
    {
        setEncounters((currentEncounters) =>
        currentEncounters.map((encounter) =>
        encounter.key === key
        ? {...encounter, [field]: value} 
        : encounter 
            )
        );
    }

    function removeEncounter(key: string) {
        setEncounters((currentEncounters) => 
            currentEncounters.filter((encounter) => encounter.key !== key) 
        );
    }

    function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        const values: NewReport = {
            regionId: Number(formData.get("regionId")),
            departureDate: String(formData.get("departureDate")),
            description: String(formData.get("description")).trim(),
            encounters: encounters
                .filter((encounter) => encounter.creatureId && encounter.outcome.trim())
                .map((encounter) => ({
                    creatureId: Number(encounter.creatureId),
                    outcome: encounter.outcome.trim(),
                })),
        };
        
        onSaved(values);
    }

    return (
        <form className="report-form" onSubmit={handleSubmit}>
            
            <div className="form-group">
                <label htmlFor="reportRegion">Region</label>
                <select 
                id="reportRegion" 
                name="regionId" 
                required 
                value={regionId}
                onChange={(event) => setRegionId(event.target.value)}
            >
                <option value="" disabled>Kies een regio</option>
                {(regions ?? []).map((region) => (
                    <option key={region.id} value={region.id}>
                        {region.name}
                    </option>
                ))}
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="departureDate">Dag van vertrek</label>
                <input
                    type="date"
                    id="departureDate"
                    name="departureDate"
                    defaultValue={report?.departureDate}
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="reportDescription">Wat gebeurde er?</label>
                <textarea
                    id="reportDescription"
                    name="description"
                    defaultValue={report?.description}
                    placeholder="Beschrijf wat er tijdens de expeditie gebeurde..."
                    required
                />
            </div>

            <section className="encounters-section">
                <div className="encounters-header">
                    <h3>Encounters</h3>

                    <Button
                        type="button"
                        variant="secondary"
                        className="add-encounter-button"
                        onClick={addEncounter}
                    >
                        + Add encounter
                    </Button>
                </div>
                
                {encounters.map((encounter, index) => (
                    <div
                        className="encounters-form-card"
                        key={encounter.key}
                    >
                        <div className="encounter-card-header">
                            <h4>Encounter {index + 1}</h4>

                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => 
                                    removeEncounter(encounter.key)
                                }
                            >
                                Remove
                            </Button>
                        </div>

                        <div className="form-group">
                            <label htmlFor={`creature-${encounter.key}`}>
                                Creature
                            </label>
                            <select
                                id={`creature-${encounter.key}`}
                                autoFocus={encounter.key === newEncounterKey}
                                value={encounter.creatureId}
                                onChange={(event) =>
                                    updateEncounter(
                                        encounter.key,
                                        "creatureId",
                                        event.target.value
                                    )
                                }
                            >
                                <option value="" disabled>Kies een creature</option>
                                {(creatures ?? []).map((creature) => (
                                    <option key={creature.id} value={creature.id}>
                                        {creature.name} ({creature.region})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor={`outcome-${encounter.key}`}>
                                Outcome
                            </label>
                            <textarea
                                id={`outcome-${encounter.key}`}
                                value={encounter.outcome}
                                onChange={(event) => 
                                    updateEncounter(
                                        encounter.key,
                                        "outcome",
                                        event.target.value
                                    )
                                }
                                placeholder="What happened to the party and creature?"
                            />
                        </div>
                    </div>
                ))}
            </section>

            <div className="modal-actions">
                <Button type="submit">{report ? "Opslaan" : "Draft Opslaan"}</Button>

                <Button
                    type="button"
                    variant="secondary"
                    onClick={onCancel}
                >
                    Annuleren
                </Button>
            </div>
        </form>
    );
}

export default ReportsForm




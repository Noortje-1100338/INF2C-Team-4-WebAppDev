import type { GearItem } from "../../../services/gearRepository";
import "./gearDetailInfo.css";
import Button from "../../ui/button/button";
import { gearKindLabels, gearConditionLabels } from "../../../constants/gearLabels";
import { ArrowRight, ShieldCheck, ShieldAlert} from "lucide-react";
import { useAuthContext } from "../../../context/authContext";

interface GearDetailInfoProps {
    gear: GearItem;
    onLoanClick: () => void;
    onReturnClick: () => void;
    onRetireClick: () => void;
}

function GearDetailInfo({ gear, onLoanClick, onReturnClick, onRetireClick }: GearDetailInfoProps) {
    const { user } = useAuthContext();
    const isOnLoan = gear.loanedTo != null;
    const mayReturn = isOnLoan && (gear.loanedToMemberId === user?.id || user?.quartermaster === true);
    const needsTraining = gear.dangerous && !user?.trained;

    return (
        <section className="gear-detail-info" aria-labelledby="gear-detail-info-title">
            <h2 id="gear-detail-info-title">Details</h2>

            <dl className="gear-detail-facts">
                <div className="gear-detail-fact">
                    <dt>Kind</dt>
                    <dd>{gearKindLabels[gear.kind] ?? gear.kind}</dd>
                </div>

                <div className="gear-detail-fact">
                    <dt>Condition</dt>
                    <dd>{gearConditionLabels[gear.condition] ?? gear.condition}</dd>
                </div>

                <div className="gear-detail-fact">
                    <dt>Status</dt>
                    <dd>{gear.retired ? "Retired" : isOnLoan ? "On loan" : "Available"}</dd>
                </div>

                <div className="gear-detail-fact">
                    <dt>Loaned to</dt>
                    <dd>{gear.loanedTo ?? "Not on loan"}</dd>
                </div>
            </dl>

            <div className="gear-detail-training">
                <div className="gear-detail-training-content">
                    {needsTraining
                        ? <ShieldAlert className="gear-detail-training-icon" size={18} strokeWidth={1.8} aria-hidden="true" />
                        : <ShieldCheck className="gear-detail-training-icon" size={18} strokeWidth={1.8} aria-hidden="true" />
                    }
                    <div className="gear-detail-training-text">
                        <div className="gear-detail-training-title">
                            <h3>{gear.dangerous ? "Training required" : "No training required"}</h3>
                        </div>

                        <div className="gear-detail-training-description">
                            <p> {!gear.dangerous ? "This gear can be used without training." : needsTraining ? "You are not yet trained. Please complete a drill in the yard first."
                            : "You are trained and may borrow this gear"}</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="gear-detail-loan">
                {mayReturn ? (
                    <Button type="button" variant="secondary" fullWidth className="gear-detail-loan-button" onClick={onReturnClick}>
                        <span>Return gear</span>
                        <ArrowRight className="gear-detail-loan-icon" size={18} strokeWidth={1.8} aria-hidden="true" />
                    </Button>
                ) : (
                    <Button type="button" variant="primary" fullWidth className="gear-detail-loan-button" onClick={onLoanClick} disabled={gear.retired || gear.loanedTo !== null || needsTraining}>
                        <span>Loan gear</span>
                        <ArrowRight className="gear-detail-loan-icon" size={18} strokeWidth={1.8} aria-hidden="true" />
                    </Button>
                )}
            </div>
            {user?.quartermaster && !gear.retired && (
                <div className="gear-detail-danger">
                    <Button type="button" variant="secondary" size="small" className="gear-detail-retire-button" onClick={onRetireClick}>                        
                        Retire gear
                    </Button>
                </div>
            )}
        </section>
    )
}

export default GearDetailInfo;
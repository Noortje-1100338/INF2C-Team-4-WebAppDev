import { Link, useNavigate, useLocation } from "react-router";
import type { GearItem } from "../../../services/gearRepository";
import Badge from "../../ui/badge/badge";
import "./gearDetailHeader.css";
import { ArrowLeft } from "lucide-react";

interface GearDetailHeaderProps {
    gear: GearItem;
    description: string;
}

function GearDetailHeader({
    gear,
    description,
}: GearDetailHeaderProps) {
    const navigate = useNavigate();
    const location = useLocation();

    function handleBack() {
        if (location.key === "default") navigate("/armory");
        else navigate(-1);
    }
    return (
        <header className="gear-detail-header">
            <div className="gear-detail-navigation">
                <button type="button" className="gear-detail-back-link" onClick={handleBack}>
                    <ArrowLeft className="gear-detail-back-icon" size={14} strokeWidth={1.8} aria-hidden="true" />
                    <span>Go Back</span>
                </button>
                <nav className="gear-detail-breadcrumb" aria-label="Breadcrumb">
                    <Link to="/">Hollowmere</Link>
                    <span aria-hidden="true">/</span>
                    <Link to="/armory">Armory</Link>
                </nav>
            </div>

            <div className="gear-detail-heading">
                <div className="gear-detail-title-row">
                    <div className="gear-detail-title">
                        <h1>{gear.name}</h1>
                    </div>
                    
                    <div className="gear-detail-status">
                        {gear.dangerous ? (
                            <Badge variant="danger">Dangerous</Badge>
                        ) : (
                            <Badge>Safe</Badge>
                        )}
                    </div>
                </div>
                <p className="gear-detail-description">{description}</p>
            </div>
        </header>
    )
}

export default GearDetailHeader;
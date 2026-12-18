import type { GearItem } from "../../services/gearRepository"
import Badge from "../ui/badge/badge"
import Card from "../ui/card/card"
import "./gearCard.css"
import { gearKindLabels, gearConditionLabels } from "../../constants/gearLabels"
import PlaceholderImage from "../ui/placeholderImage/placeholderImage"
import { Link } from "react-router"

interface GearCardProps {
    gear: GearItem;
}

function GearCard({ gear }: GearCardProps) {
    const isOnLoan = gear.loanedTo !== null;
    const isAvailable = !gear.retired && !isOnLoan;

    return (
        <Card className={`gear-card${isAvailable? "" : " gear-card--unavailable"}`}>
            <div className="gear-card-top">
                <span className="gear-card-label">
                    {gearKindLabels[gear.kind] || gear.kind}
                </span>

                <span className="gear-card-column-badge">
                    {gear.dangerous ? ( 
                        <Badge variant="danger">Dangerous</Badge>
                    ) : (
                        <Badge>Safe</Badge>
                    )}
                </span>
            </div>

            <div className="gear-card-content">
                <div className="gear-card-title-row">
                    <h3 className="gear-card-title">{gear.name}</h3>

                    <span className="gear-card-row-badge">
                        {gear.dangerous ? (
                            <Badge variant="danger">Dangerous</Badge>
                        ) : (
                            <Badge>Safe</Badge>
                        )}
                    </span>
                </div>
            </div>

            <div className="gear-card-image">
                <PlaceholderImage src={gear.imageUrl} alt={`Image of ${gear.name}`} />
            </div>

            <dl className="gear-card-facts">
                <div className="gear-card-fact">
                    <dt>Condition</dt>
                    <dd>{gearConditionLabels[gear.condition] ?? gear.condition}</dd>
                </div>
                <div className="gear-card-fact gear-card-fact-end">
                    <dt>Status</dt>
                    <dd>{gear.retired ? "Retired" : isOnLoan ? "On loan" : "Available"}</dd>
                </div>
            </dl>
            <Link className="gear-card-action" to={`/armory/${gear.id}`}>
                View details
            </Link>
        </Card>
    )
}

export default GearCard;
export interface Encounter {
    id: number;
    creatureId: number;
    creature: string;
    outcome: string;
}

export interface Report {
    id: number;
    writerId: number;
    writtenBy: string;
    regionId: number;
    region: string;
    departureDate: string;
    description: string;
    status: "draft" | "filed";
    encounters: Encounter[];
}

export interface Region {
    id: number;
    name: string;
}

export interface Creature {
    id: number;
    name: string;
    region: string;
}


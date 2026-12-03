import type { Region, Creature } from "../components/archive/reports"

interface CreatureResponse {
    id: number;
    name: string;
    regionName: string;
}

export async function getRegions(): Promise<Region[]> {
    const res = await fetch('/api/regions', { credentials: 'include' });
    if (!res.ok) throw new Error("Regio's ophalen mislukt");
    return res.json();
}

export async function getCreatures(): Promise<Creature[]> {
    const res = await fetch('/api/creatures', { credentials: 'include'});
    if (!res.ok) throw new Error('Creatures ophalen mislukt');
    const raw: CreatureResponse[] = await res.json();
    return raw.map((creature) => ({
        id: creature.id,
        name: creature.name,
        region: creature.regionName,
    }));

}
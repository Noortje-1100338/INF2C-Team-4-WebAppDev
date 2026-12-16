import type { Report } from "../components/archive/reports";

interface EncounterResponse {
    id: number;
    creatureId: number;
    creatureName: string;
    outcome: string;
}

interface ReportResponse {
    id: number;
    writerId: number;
    writerName: string;
    regionId: number;
    regionName: string;
    departureDate: string;
    text: string;
    status: "draft" | "filed";
    encounters: EncounterResponse[];
}

export interface NewReport {
    regionId: number;
    departureDate: string;
    description: string;
    encounters: { creatureId: number; outcome: string}[];
}

const API_BASE = '/api/reports';

function toReport(raw: ReportResponse): Report {
    return {
        id: raw.id,
        writerId: raw.writerId,
        writtenBy: raw.writerName,
        regionId: raw.regionId,
        region: raw.regionName,
        departureDate: raw.departureDate,
        description: raw.text,
        status: raw.status,
        encounters: raw.encounters.map((encounter) => ({
            id: encounter.id,
            creatureId: encounter.creatureId,
            creature: encounter.creatureName,
            outcome: encounter.outcome,
        })),
    };
}

async function errorFrom(res: Response, fallback: string): Promise<Error> {
    const error = await res.json().catch(() => null);
    return new Error(error?.message ?? fallback);
}

export async function getReports(): Promise<Report[]> {
    const res = await fetch(API_BASE, { credentials: 'include' });
    if (!res.ok) throw await errorFrom(res, 'Rapporten ophalen mislukt');
    const raw: ReportResponse[] = await res.json();
    return raw.map(toReport);
}

export async function getReport(id: number): Promise<Report> {
    const res = await fetch(`${API_BASE}/${id}`, { credentials: 'include'});
    if (res.status === 404) throw new Error('Rapport niet gevonden');
    if (!res.ok) throw await errorFrom(res, 'Rapport ophalen mislukt');
    const raw: ReportResponse = await res.json();
    return toReport(raw);
}

export async function createReport(data: NewReport): Promise<Report> {
    const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
            regionId: data.regionId,
            departureDate: data.departureDate,
            text: data.description,
            encounters: data.encounters,
        }),
    });
    if (!res.ok) throw await errorFrom(res, 'Rapport opslaan mislukt');
    const raw: ReportResponse = await res.json();
    return toReport(raw);
}

export async function fileReport(id: number): Promise<Report> {
    const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json'},
        credentials: 'include',
        body: JSON.stringify({ status: 'filed'}),
    });
    if (!res.ok) throw await errorFrom(res, 'Rapport filen mislukt');
    const raw: ReportResponse = await res.json();
    return toReport(raw);
}

export async function updateReport(id: number, data: NewReport): Promise<Report> {
    const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json'},
        credentials: 'include',
        body: JSON.stringify({
            regionId: data.regionId,
            departuredate: data.departureDate,
            text: data.description,
            encounters: data.encounters,
        }),
    });
    if (!res.ok) throw await errorFrom(res, 'Rapport bijwerken mislukt');
    const raw: ReportResponse = await res.json(); 
    return toReport(raw);
}

export async function deleteReport(id: number): Promise<void> {
    const res = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
        credentials: 'include',
    });
    if (!res.ok) throw await errorFrom(res, 'Rapport verwijderen mislukt');
}
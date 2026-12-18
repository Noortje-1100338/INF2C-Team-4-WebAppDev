export interface QuestMember {
  id: number;
  name: string;
  trained: boolean;
}

export interface QuestCreature {
  id: number;
  name: string;
  region: string;
  dangerous: boolean;
}

export interface QuestRequest {
  id: number;
  memberId: number;
  confirmed: boolean;
  memberName: string;
  memberTrained: boolean;
}

export interface Quest {
  id: number;
  leaderId: number;
  leaderName: string;
  leaderTrained: boolean;
  village: string;
  areaDescription: string;
  creatureId: number | null;
  departureDate: string;
  durationDays: number;
  partySize: number;
  cancelled: boolean;
  requests: QuestRequest[];
}

export interface QuestDetails {
  village: string;
  areaDescription: string;
  creatureId: number | null;
  departureDate: string;
  durationDays: number;
  partySize: number;
}

export const questMembers: QuestMember[] = [
  { id: 7, name: "7", trained: true },
  { id: 12, name: "12", trained: true },
  { id: 3, name: "3", trained: false },
  { id: 1, name: "1", trained: false },
  { id: 9, name: "9", trained: true },
];

export const questCreatures: QuestCreature[] = [
  { id: 1, name: "Zombie", region: "Swamp", dangerous: true },
  { id: 2, name: "Creeper", region: "Forest", dangerous: true },
  { id: 3, name: "Skeleton", region: "Plains", dangerous: true },
  {
    id: 4,
    name: "Spider",
    region: "Cave",
    dangerous: true,
  },
  {
    id: 5,
    name: "Enderman",
    region: "End",
    dangerous: true,
  },
];

export async function fetchQuests(): Promise<Quest[]> {
  const response = await fetch("/api/quest", { credentials: "include" });
  if (!response.ok) {
    throw new Error("Failed to fetch quests");
  }
  return response.json() as Promise<Quest[]>;
}

export async function createQuest(quest: QuestDetails): Promise<Quest> {
  const response = await fetch("/api/quest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(quest),
  });
  if (!response.ok) {
    throw new Error("Failed to create quest");
  }
  return response.json() as Promise<Quest>;
}

export async function updateQuest(
  id: number,
  quest: QuestDetails,
): Promise<Quest> {
  const response = await fetch(`/api/quest/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(quest),
  });
  if (!response.ok) {
    throw new Error("Failed to update quest");
  }
  return response.json() as Promise<Quest>;
}

export async function deleteQuest(id: number): Promise<void> {
  const response = await fetch(`/api/quest/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Failed to delete quest");
  }
}

async function updateQuestAction(
  url: string,
  options: RequestInit,
): Promise<Quest> {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
  });
  if (!response.ok) {
    const body = await response.text();
    let message = body;
    try {
      const payload: unknown = JSON.parse(body);
      if (typeof payload === "string") {
        message = payload;
      } else if (
        typeof payload === "object" &&
        payload !== null &&
        "message" in payload &&
        typeof payload.message === "string"
      ) {
        message = payload.message;
      } else if (
        typeof payload === "object" &&
        payload !== null &&
        "title" in payload &&
        typeof payload.title === "string"
      ) {
        message = payload.title;
      }
    } catch {}
    throw new Error(message || `Request failed (${response.status}).`);
  }
  return response.json() as Promise<Quest>;
}

export function requestQuestPlace(id: number): Promise<Quest> {
  return updateQuestAction(`/api/quest/${id}/requests`, { method: "POST" });
}

export function confirmQuestRequest(
  questId: number,
  requestId: number,
): Promise<Quest> {
  return updateQuestAction(
    `/api/quest/${questId}/requests/${requestId}/confirm`,
    { method: "POST" },
  );
}

export function cancelQuest(id: number): Promise<Quest> {
  return updateQuestAction(`/api/quest/${id}/cancel`, { method: "PUT" });
}

export function transferQuestLeadership(
  questId: number,
  newLeaderId: number,
): Promise<Quest> {
  return updateQuestAction(`/api/quest/${questId}/transfer`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ newLeaderId }),
  });
}

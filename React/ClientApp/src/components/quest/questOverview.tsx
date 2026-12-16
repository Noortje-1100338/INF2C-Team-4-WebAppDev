import { useState } from "react";
import Button from "../ui/button/button";
import {
  questCreatures,
  questMembers,
  type Quest,
  type QuestMember,
} from "../../services/questRepository";
import "./questOverview.css";

interface QuestOverviewProps {
  quests: Quest[];
  currentMember: QuestMember;
  onRequest: (questId: number) => void;
  onConfirm: (questId: number, requestId: number) => void;
  onEdit: (quest: Quest) => void;
  onCancelQuest: (quest: Quest) => void;
  onDelete: (quest: Quest) => void;
  onTransfer: (questId: number, memberId: number) => void;
}

interface QuestCardProps {
  quest: Quest;
  currentMember: QuestMember;
  today: string;
  onRequest: (questId: number) => void;
  onConfirm: (questId: number, requestId: number) => void;
  onEdit: (quest: Quest) => void;
  onCancelQuest: (quest: Quest) => void;
  onDelete: (quest: Quest) => void;
  onTransfer: (questId: number, memberId: number) => void;
}

type QuestOwnerFilter = "all" | "mine";
type TypeFilter = "all" | "dangerous" | "regular" | "cancelled";
type DateFilter = "all" | "upcoming" | "past";
type DateSortOrder = "soonest" | "latest";

function getCreature(creatureId: number | null) {
  return questCreatures.find((creature) => creature.id === creatureId);
}

function matchesType(quest: Quest, filter: TypeFilter): boolean {
  if (filter === "all") return true;
  if (filter === "cancelled") return quest.cancelled;
  if (quest.cancelled) return false;
  const isDangerous = Boolean(getCreature(quest.creatureId)?.dangerous);
  return filter === "dangerous" ? isDangerous : !isDangerous;
}

function matchesDate(quest: Quest, filter: DateFilter, today: string): boolean {
  if (filter === "all") return true;
  const isUpcoming = quest.departureDate > today;
  return filter === "upcoming" ? isUpcoming : !isUpcoming;
}

function getToday(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(date: Date): string {
  if (Number.isNaN(date.getTime())) {
    return "Ongeldige datum";
  }

  return new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getAvailableMembers(quest: Quest): QuestMember[] {
  return quest.requests
    .filter((request) => request.confirmed)
    .map((request) =>
      questMembers.find((member) => member.id === request.memberId),
    )
    .filter((member): member is QuestMember => member !== undefined);
}

function QuestCard({
  quest,
  currentMember,
  today,
  onRequest,
  onConfirm,
  onEdit,
  onCancelQuest,
  onDelete,
  onTransfer,
}: QuestCardProps) {
  const [newLeaderId, setNewLeaderId] = useState<number | null>(null);
  const leader =
    quest.leaderId === currentMember.id
      ? currentMember
      : questMembers.find((member) => member.id === quest.leaderId);
  const creature = getCreature(quest.creatureId);
  const confirmedRequests = quest.requests.filter(
    (request) => request.confirmed,
  );
  const usedPlaces = confirmedRequests.length + 1;
  const freePlaces = Math.max(quest.partySize - usedPlaces, 0);
  const partyFill = Math.min((usedPlaces / quest.partySize) * 100, 100);
  const currentRequest = quest.requests.find(
    (request) => request.memberId === currentMember.id,
  );
  const isLeader = quest.leaderId === currentMember.id;
  const hasDeparted = quest.departureDate <= today;
  const canRequest =
    !isLeader && !currentRequest && !quest.cancelled && !hasDeparted;
  const canConfirm =
    isLeader &&
    !quest.cancelled &&
    !hasDeparted &&
    confirmedRequests.length + 1 < quest.partySize;
  const availableMembers = getAvailableMembers(quest);
  const departure = new Date(`${quest.departureDate}T00:00:00`);
  const returnDate = new Date(departure);
  returnDate.setDate(returnDate.getDate() + quest.durationDays);

  function transferLeader(): void {
    if (newLeaderId === null) {
      return;
    }
    onTransfer(quest.id, newLeaderId);
    setNewLeaderId(null);
  }

  return (
    <article
      className={`quest-card${quest.cancelled ? " quest-card-cancelled" : ""}`}
    >
      <details className="quest-disclosure">
        <summary className="quest-card-summary">
          <h3 className="quest-card-title">
            {quest.village}
            <span
              className={`quest-status${quest.cancelled ? " cancelled" : creature?.dangerous ? " dangerous" : " regular"}`}
            >
              {quest.cancelled
                ? "Geannuleerd"
                : creature?.dangerous
                  ? "Gevaarlijk"
                  : "Regulier"}
            </span>
          </h3>
          <p className="quest-card-summary-meta">
            Vertrek {formatDate(departure)} ·{" "}
            {freePlaces > 0
              ? `${freePlaces} ${freePlaces === 1 ? "plek" : "plekken"} vrij`
              : "Partij compleet"}
          </p>
          <span className="quest-card-action">Details</span>
        </summary>

        <div className="quest-card-expanded">
          <p className="quest-leader">
            Leider: {leader?.name ?? "Onbekend"}
            {leader?.trained ? " · Getraind" : ""}
          </p>
          <p className="quest-description">{quest.areaDescription}</p>
          {creature && (
            <p
              className={`quest-creature${creature.dangerous ? " dangerous" : ""}`}
            >
              Wezen: {creature.name} ({creature.region})
              {creature.dangerous && " - Gevaarlijk"}
            </p>
          )}
          <div className="quest-dates">
            <p>
              <span>Terug verwacht</span>
              <strong>{formatDate(returnDate)}</strong>
            </p>
            <p>
              <span>Duur</span>
              <strong>{quest.durationDays} dagen</strong>
            </p>
          </div>
          <div className="quest-party">
            <p>
              Plekken: {usedPlaces} van {quest.partySize} bezet
            </p>
            <div
              className="quest-party-progress"
              role="progressbar"
              aria-label="Bezetting van de questpartij"
              aria-valuemin={0}
              aria-valuemax={quest.partySize}
              aria-valuenow={usedPlaces}
            >
              <span style={{ width: `${partyFill}%` }} />
            </div>
          </div>
          {isLeader && (
            <div className="quest-requests">
              <h4>Aanvragen</h4>
              {quest.requests.length === 0 ? (
                <p>Er zijn nog geen aanvragen.</p>
              ) : (
                <ul>
                  {quest.requests.map((request) => {
                    const member =
                      request.memberId === currentMember.id
                        ? currentMember
                        : questMembers.find(
                            (candidate) => candidate.id === request.memberId,
                          );
                    const canJoin =
                      !creature?.dangerous || Boolean(member?.trained);

                    return (
                      <li key={request.id}>
                        <span>
                          {member?.name ?? "Onbekend lid"}
                          {member?.trained ? " (getraind)" : ""}:{" "}
                          {request.confirmed ? "Bevestigd" : "Aanvraag"}
                        </span>
                        {!request.confirmed && canConfirm && (
                          <Button
                            size="small"
                            onClick={() => onConfirm(quest.id, request.id)}
                            disabled={!canJoin}
                          >
                            Bevestigen
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {!isLeader && currentRequest && !quest.cancelled && (
            <p className="quest-request-status" role="status">
              {currentRequest.confirmed
                ? "Je plek is bevestigd."
                : hasDeparted
                  ? "Je aanvraag is niet voor vertrek bevestigd; je blijft thuis."
                  : "Je aanvraag wacht op bevestiging van de leider."}
            </p>
          )}
          {canRequest && (
            <Button onClick={() => onRequest(quest.id)}>
              Vraag een plek aan
            </Button>
          )}

          {isLeader && (
            <div className="quest-leader-actions">
              {!quest.cancelled && (
                <>
                  <Button variant="secondary" onClick={() => onEdit(quest)}>
                    Quest wijzigen
                  </Button>
                  <Button variant="danger" onClick={() => onCancelQuest(quest)}>
                    Quest annuleren
                  </Button>
                </>
              )}
              <Button variant="danger" onClick={() => onDelete(quest)}>
                Quest verwijderen
              </Button>

              {!quest.cancelled && availableMembers.length > 0 && (
                <div className="quest-transfer">
                  <label htmlFor={`transfer-${quest.id}`}>
                    Leiderschap overdragen
                  </label>
                  <div>
                    <select
                      id={`transfer-${quest.id}`}
                      value={newLeaderId ?? ""}
                      onChange={(event) =>
                        setNewLeaderId(Number(event.target.value))
                      }
                    >
                      <option value="">Kies een bevestigd lid</option>
                      {availableMembers.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                    <Button
                      size="small"
                      disabled={!newLeaderId}
                      onClick={transferLeader}
                    >
                      Overdragen
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </details>
    </article>
  );
}

function QuestOverview({
  quests,
  currentMember,
  onRequest,
  onConfirm,
  onEdit,
  onCancelQuest,
  onDelete,
  onTransfer,
}: QuestOverviewProps) {
  const [questFilter, setQuestFilter] = useState<QuestOwnerFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [dateSortOrder, setDateSortOrder] =
    useState<DateSortOrder>("soonest");
  const today = getToday();
  const myQuests = quests.filter(
    (quest) => quest.leaderId === currentMember.id,
  );
  const upcomingCount = quests.filter((quest) =>
    matchesDate(quest, "upcoming", today),
  ).length;
  const pastCount = quests.filter((quest) =>
    matchesDate(quest, "past", today),
  ).length;
  const visibleQuests = quests
    .filter(
      (quest) =>
        (questFilter === "all" || quest.leaderId === currentMember.id) &&
        matchesType(quest, typeFilter) &&
        matchesDate(quest, dateFilter, today),
    )
    .sort((first, second) => {
      const direction = dateSortOrder === "soonest" ? 1 : -1;
      return (
        first.departureDate.localeCompare(second.departureDate) * direction ||
        first.id - second.id
      );
    });

  return (
    <section className="quest-overview" aria-labelledby="quest-overview-title">
      <div className="quest-overview-heading">
        <div>
          <p className="modal-eyebrow">Quest board</p>
          <h2 id="quest-overview-title">
            {questFilter === "mine" ? "Mijn quests" : "Alle quests"}
          </h2>
        </div>
      </div>

      <div className="quest-filter-panel">
        <div className="quest-filter-heading">
          <h3>Filter en sorteer</h3>
          <p aria-live="polite">
            {visibleQuests.length}{" "}
            {visibleQuests.length === 1 ? "quest" : "quests"} getoond
          </p>
        </div>
        <div className="quest-filters">
          <label className="quest-filter-control">
            <span>Geplaatst door</span>
            <select
              value={questFilter}
              onChange={(event) =>
                setQuestFilter(event.target.value as QuestOwnerFilter)
              }
            >
              <option value="all">Iedereen ({quests.length})</option>
              <option value="mine">Mijn quests ({myQuests.length})</option>
            </select>
          </label>
          <label className="quest-filter-control">
            <span>Questsoort</span>
            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as TypeFilter)
              }
            >
              <option value="all">Alle quests</option>
              <option value="dangerous">Gevaarlijk</option>
              <option value="regular">Regulier</option>
              <option value="cancelled">Geannuleerd</option>
            </select>
          </label>
          <label className="quest-filter-control">
            <span>Vertrekdatum</span>
            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value as DateFilter)
              }
            >
              <option value="all">Alle datums</option>
              <option value="upcoming">{`Aankomend (${upcomingCount})`}</option>
              <option value="past">{`Afgelopen (${pastCount})`}</option>
            </select>
          </label>
          <label className="quest-filter-control">
            <span>Sorteren op</span>
            <select
              value={dateSortOrder}
              onChange={(event) =>
                setDateSortOrder(event.target.value as DateSortOrder)
              }
            >
              <option value="soonest">Eerstvolgende eerst</option>
              <option value="latest">Verste weg eerst</option>
            </select>
          </label>
        </div>
      </div>

      {visibleQuests.length === 0 ? (
        <p className="quest-empty">
          {questFilter === "mine" &&
          typeFilter === "all" &&
          dateFilter === "all"
            ? "Je hebt nog geen quests geplaatst."
            : "Geen quests gevonden met deze filters."}
        </p>
      ) : (
        <div className="quest-grid">
          {visibleQuests.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              currentMember={currentMember}
              today={today}
              onRequest={onRequest}
              onConfirm={onConfirm}
              onEdit={onEdit}
              onCancelQuest={onCancelQuest}
              onDelete={onDelete}
              onTransfer={onTransfer}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default QuestOverview;

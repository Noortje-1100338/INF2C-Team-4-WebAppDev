import { useState } from "react";
import Button from "../ui/button/button";
import {
  questCreatures,
  type Quest,
  type QuestMember,
} from "../../services/questRepository";
import "./questOverview.css";

interface QuestOverviewProps {
  quests: Quest[];
  currentMember: QuestMember;
  onRequest: (questId: number) => Promise<void>;
  onConfirm: (questId: number, requestId: number) => void;
  onEdit: (quest: Quest) => void;
  onCancelQuest: (quest: Quest) => void;
  onDelete: (quest: Quest) => void;
  onTransfer: (questId: number, memberId: number) => Promise<string | null>;
}

interface QuestCardProps {
  quest: Quest;
  currentMember: QuestMember;
  today: string;
  onRequest: (questId: number) => Promise<void>;
  onConfirm: (questId: number, requestId: number) => void;
  onEdit: (quest: Quest) => void;
  onCancelQuest: (quest: Quest) => void;
  onDelete: (quest: Quest) => void;
  onTransfer: (questId: number, memberId: number) => Promise<string | null>;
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
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getAvailableMembers(quest: Quest): QuestMember[] {
  return quest.requests
    .filter((request) => request.confirmed)
    .map((request) => ({
      id: request.memberId,
      name: request.memberName,
      trained: request.memberTrained,
    }));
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
  const [isRequesting, setIsRequesting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferError, setTransferError] = useState("");
  const [transferStatus, setTransferStatus] = useState("");
  const leader =
    quest.leaderId === currentMember.id
      ? currentMember
      : {
          id: quest.leaderId,
          name: quest.leaderName,
          trained: quest.leaderTrained,
        };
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

  async function transferLeader(): Promise<void> {
    if (newLeaderId === null || isTransferring) {
      return;
    }
    setIsTransferring(true);
    setTransferError("");
    setTransferStatus("");
    try {
      const error = await onTransfer(quest.id, newLeaderId);
      if (error) {
        setTransferError(error);
        return;
      }
      setNewLeaderId(null);
      setTransferStatus("Leadership was transferred.");
    } catch (error) {
      setTransferError(
        error instanceof Error
          ? error.message
          : "Leadership could not be transferred.",
      );
    } finally {
      setIsTransferring(false);
    }
  }

  async function requestPlace(): Promise<void> {
    setIsRequesting(true);
    setRequestError("");
    try {
      await onRequest(quest.id);
    } catch (error) {
      setRequestError(
        error instanceof Error ? error.message : "Could not request a place.",
      );
    } finally {
      setIsRequesting(false);
    }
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
                ? "Cancelled"
                : creature?.dangerous
                  ? "Dangerous"
                  : "Regular"}
            </span>
          </h3>
          <p className="quest-card-summary-meta">
            Departure {formatDate(departure)} ·{" "}
            {freePlaces > 0
              ? `${freePlaces} ${freePlaces === 1 ? "place" : "places"} available`
              : "Party complete"}
          </p>
          <span className="quest-card-action">Details</span>
        </summary>

        <div className="quest-card-expanded">
          <p className="quest-leader">
            Leader: {leader?.name ?? "Unknown"}
            {leader?.trained ? " · Trained" : ""}
          </p>
          <p className="quest-description">{quest.areaDescription}</p>
          {creature && (
            <p
              className={`quest-creature${creature.dangerous ? " dangerous" : ""}`}
            >
              Creature: {creature.name} ({creature.region})
              {creature.dangerous && " - Dangerous"}
            </p>
          )}
          <div className="quest-dates">
            <p>
              <span>Expected return</span>
              <strong>{formatDate(returnDate)}</strong>
            </p>
            <p>
              <span>Duration</span>
              <strong>{quest.durationDays} days</strong>
            </p>
          </div>
          <div className="quest-party">
            <p>
              Places: {usedPlaces} of {quest.partySize} filled
            </p>
            <div
              className="quest-party-progress"
              role="progressbar"
              aria-label="Quest party capacity"
              aria-valuemin={0}
              aria-valuemax={quest.partySize}
              aria-valuenow={usedPlaces}
            >
              <span style={{ width: `${partyFill}%` }} />
            </div>
          </div>
          {isLeader && (
            <div className="quest-requests">
              <h4>Requests</h4>
              {quest.requests.length === 0 ? (
                <p>There are no requests yet.</p>
              ) : (
                <ul>
                  {quest.requests.map((request) => {
                    const member =
                      request.memberId === currentMember.id
                        ? currentMember
                        : {
                            id: request.memberId,
                            name: request.memberName,
                            trained: request.memberTrained,
                          };
                    const canJoin =
                      !creature?.dangerous || Boolean(member?.trained);

                    return (
                      <li key={request.id}>
                        <span>
                          {member?.name ?? "Unknown member"}
                          {member?.trained ? " (trained)" : ""}:{" "}
                          {request.confirmed ? "Confirmed" : "Request"}
                        </span>
                        {!request.confirmed && canConfirm && (
                          <Button
                            size="small"
                            onClick={() => onConfirm(quest.id, request.id)}
                            disabled={!canJoin}
                          >
                            Confirm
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
                ? "Your place is confirmed."
                : hasDeparted
                  ? "Your request was not confirmed before departure; you stay home."
                  : "Your request is waiting for the leader's confirmation."}
            </p>
          )}
          {canRequest && (
            <div>
              <Button onClick={() => void requestPlace()} disabled={isRequesting}>
                {isRequesting ? "Requesting..." : "Request a place"}
              </Button>
              {requestError && (
                <p className="quest-request-status" role="alert">
                  {requestError}
                </p>
              )}
            </div>
          )}

          {isLeader && (
            <div className="quest-leader-actions">
              {!quest.cancelled && (
                <>
                  <Button variant="secondary" onClick={() => onEdit(quest)}>
                    Edit quest
                  </Button>
                  <Button variant="danger" onClick={() => onCancelQuest(quest)}>
                    Cancel quest
                  </Button>
                </>
              )}
              <Button variant="danger" onClick={() => onDelete(quest)}>
                Delete quest
              </Button>

              {!quest.cancelled &&
                !hasDeparted &&
                availableMembers.length > 0 && (
                <div className="quest-transfer">
                  <label htmlFor={`transfer-${quest.id}`}>
                    Transfer leadership
                  </label>
                  <div>
                    <select
                      id={`transfer-${quest.id}`}
                      value={newLeaderId ?? ""}
                      disabled={isTransferring}
                      onChange={(event) =>
                        setNewLeaderId(Number(event.target.value))
                      }
                    >
                      <option value="">Choose a confirmed member</option>
                      {availableMembers.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                    <Button
                      size="small"
                      disabled={!newLeaderId || isTransferring}
                      onClick={() => void transferLeader()}
                    >
                      {isTransferring ? "Transferring..." : "Transfer"}
                    </Button>
                  </div>
                  {transferError && (
                    <p className="quest-transfer-feedback error" role="alert">
                      {transferError}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
          {transferStatus && (
            <p className="quest-transfer-feedback" role="status">
              {transferStatus}
            </p>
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
  const [dateFilter, setDateFilter] = useState<DateFilter>("upcoming");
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
  const heading =
    dateFilter === "upcoming"
      ? questFilter === "mine"
        ? "My upcoming quests"
        : "Upcoming quests"
      : dateFilter === "past"
        ? questFilter === "mine"
          ? "My past quests"
          : "Past quests"
        : questFilter === "mine"
          ? "My quests"
          : "All quests";

  return (
    <section className="quest-overview" aria-labelledby="quest-overview-title">
      <div className="quest-overview-heading">
        <div>
          <p className="modal-eyebrow">Quest board</p>
          <h2 id="quest-overview-title">{heading}</h2>
        </div>
      </div>

      <div className="quest-filter-panel">
        <div className="quest-filter-heading">
          <h3>Filter and sort</h3>
          <p aria-live="polite">
            {visibleQuests.length}{" "}
            {visibleQuests.length === 1 ? "quest" : "quests"} shown
          </p>
        </div>
        <div className="quest-filters">
          <label className="quest-filter-control">
            <span>Posted by</span>
            <select
              value={questFilter}
              onChange={(event) =>
                setQuestFilter(event.target.value as QuestOwnerFilter)
              }
            >
              <option value="all">Everyone ({quests.length})</option>
              <option value="mine">My quests ({myQuests.length})</option>
            </select>
          </label>
          <label className="quest-filter-control">
            <span>Quest type</span>
            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as TypeFilter)
              }
            >
              <option value="all">All quests</option>
              <option value="dangerous">Dangerous</option>
              <option value="regular">Regular</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          <label className="quest-filter-control">
            <span>Departure date</span>
            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value as DateFilter)
              }
            >
              <option value="all">All dates</option>
              <option value="upcoming">{`Upcoming (${upcomingCount})`}</option>
              <option value="past">{`Past (${pastCount})`}</option>
            </select>
          </label>
          <label className="quest-filter-control">
            <span>Sort by</span>
            <select
              value={dateSortOrder}
              onChange={(event) =>
                setDateSortOrder(event.target.value as DateSortOrder)
              }
            >
              <option value="soonest">Soonest first</option>
              <option value="latest">Latest first</option>
            </select>
          </label>
        </div>
      </div>

      {visibleQuests.length === 0 ? (
        <p className="quest-empty">
          {questFilter === "mine" &&
          typeFilter === "all" &&
          dateFilter === "all"
            ? "You have not posted any quests yet."
            : "No quests match these filters."}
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

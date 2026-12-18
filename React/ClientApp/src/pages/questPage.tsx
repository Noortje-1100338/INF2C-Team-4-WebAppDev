import Button from "../components/ui/button/button";
import Modal from "../components/ui/modal/modal";
import QuestForm from "../components/quest/questForm";
import QuestOverview from "../components/quest/questOverview";
import useModal from "../hooks/useModal";
import { useEffect, useState } from "react";
import { useAuthContext } from "../context/authContext";
import {
  cancelQuest as cancelQuestRequest,
  createQuest as createQuestRequest,
  confirmQuestRequest as confirmQuestRequestAction,
  deleteQuest as deleteQuestRequest,
  fetchQuests,
  questCreatures,
  questMembers,
  requestQuestPlace,
  transferQuestLeadership,
  updateQuest as updateQuestRequest,
  type Quest,
  type QuestDetails,
  type QuestMember,
} from "../services/questRepository";
import "./questPage.css";

// Geef datum als YYYY-MM-DD
function getLocalToday(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function findCreature(creatureId: number | null) {
  return questCreatures.find((creature) => creature.id === creatureId);
}

function QuestPage() {
  const { user } = useAuthContext();
  const { isOpen, openModal, closeModal } = useModal();
  const [questState, setQuestState] = useState<{
    quests: Quest[];
    error: string;
  }>({
    quests: [],
    error: "",
  });
  useEffect(() => {
    let isCurrent = true;

    fetchQuests()
      .then((quests) => {
        if (isCurrent) {
          setQuestState({ quests, error: "" });
        }
      })
      .catch(() => {
        if (isCurrent) {
          setQuestState({
            quests: [],
            error: "The quests could not be loaded.",
          });
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);
  const [notice, setNotice] = useState("");
  const quests = questState.quests;
  const loadError = questState.error;

  if (!user) {
    return <main className="quest-page">You need to be logged in.</main>;
  }

  const activeMember: QuestMember = {
    id: user.id,
    name: user.name,
    trained: user.trained,
  };
  const findMember = (memberId: number) =>
    memberId === activeMember.id
      ? activeMember
      : questMembers.find((member) => member.id === memberId);

  function applyQuestUpdate(updatedQuest: Quest, successMessage: string): void {
    setQuestState((current) => ({
      ...current,
      quests: current.quests.map((quest) =>
        quest.id === updatedQuest.id ? updatedQuest : quest,
      ),
    }));
    setNotice(successMessage);
  }

  function validateQuest(details: QuestDetails): string | null {
    const creature = findCreature(details.creatureId);

    if (details.creatureId && !creature) {
      return "Choose a creature from the bestiary.";
    }
    if (creature?.dangerous && !activeMember.trained) {
      return "A trained member must lead a dangerous quest.";
    }
    if (details.departureDate <= getLocalToday()) {
      return "The departure date must be later than today.";
    }
    if (!details.village || !details.areaDescription) {
      return "Enter the village and area description.";
    }

    if (editingQuest) {
      if (editingQuest.leaderId !== activeMember.id || editingQuest.cancelled) {
        return "Only the quest leader can edit this quest.";
      }

      const confirmedRequests = editingQuest.requests.filter(
        (request) => request.confirmed,
      );
      if (confirmedRequests.length + 1 > details.partySize) {
        return "The party size is too small for the confirmed members.";
      }
      if (
        creature?.dangerous &&
        confirmedRequests.some((request) => {
          const member = findMember(request.memberId);
          return !member?.trained;
        })
      ) {
        return "A dangerous quest can only include trained members.";
      }
    }

    return null;
  }

  async function saveQuest(details: QuestDetails): Promise<string | null> {
    const validationError = validateQuest(details);
    if (validationError) {
      return validationError;
    }

    try {
      if (editingQuest) {
        const updatedQuest = await updateQuestRequest(editingQuest.id, {
          ...details,
        });

        setQuestState((current) => ({
          ...current,
          quests: current.quests.map((quest) =>
            quest.id === updatedQuest.id ? updatedQuest : quest,
          ),
        }));
        setNotice("The quest was updated.");
      } else {
        const newQuest = await createQuestRequest({
          ...details,
        });
        setQuestState((current) => ({
          ...current,
          quests: [...current.quests, newQuest],
        }));
        setNotice("The quest was added.");
      }
      setEditingQuest(null);
      closeModal();
      return null;
    } catch {
      return "Saving failed.";
    }
  }

  function openCreateModal(): void {
    setEditingQuest(null);
    openModal();
  }

  function closeQuestModal(): void {
    setEditingQuest(null);
    closeModal();
  }

  function editQuest(quest: Quest): void {
    if (quest.leaderId !== activeMember.id || quest.cancelled) {
      return;
    }
    setEditingQuest(quest);
    openModal();
  }

  // Vraag een plek aan
  async function requestPlace(questId: number): Promise<void> {
    const updatedQuest = await requestQuestPlace(questId);
    applyQuestUpdate(
      updatedQuest,
      "Your request is waiting for the leader's confirmation.",
    );
  }

  async function confirmRequest(questId: number, requestId: number): Promise<void> {
    try {
      const updatedQuest = await confirmQuestRequestAction(questId, requestId);
      applyQuestUpdate(updatedQuest, "The request was confirmed.");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Could not confirm the request.",
      );
    }
  }

  async function cancelQuest(quest: Quest): Promise<void> {
    if (quest.leaderId !== activeMember.id || quest.cancelled) {
      setNotice("Only the leader can cancel this quest.");
      return;
    }
    if (
      !window.confirm(
        `Are you sure you want to cancel the quest in ${quest.village}?`,
      )
    ) {
      return;
    }

    try {
      const updatedQuest = await cancelQuestRequest(quest.id);
      applyQuestUpdate(updatedQuest, "The quest was cancelled.");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "The quest could not be cancelled.",
      );
    }
  }

  async function removeQuest(quest: Quest): Promise<void> {
    if (quest.leaderId !== activeMember.id) {
      setNotice("Only the leader can delete this quest.");
      return;
    }
    if (
      !window.confirm(
        `Are you sure you want to delete the quest in ${quest.village}?`,
      )
    ) {
      return;
    }

    try {
      await deleteQuestRequest(quest.id);
      setQuestState((current) => ({
        ...current,
        quests: current.quests.filter((item) => item.id !== quest.id),
      }));
      setNotice("The quest was deleted.");
    } catch {
      setNotice("The quest could not be deleted.");
    }
  }

  // Leiderschap overdragen
  async function transferLeadership(
    questId: number,
    newLeaderId: number,
  ): Promise<void> {
    const quest = quests.find((item) => item.id === questId);
    if (!quest || quest.leaderId !== activeMember.id || quest.cancelled) {
      setNotice("Only the leader can transfer leadership.");
      return;
    }

    try {
      const updatedQuest = await transferQuestLeadership(questId, newLeaderId);
      applyQuestUpdate(updatedQuest, "Leadership was transferred.");
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Leadership could not be transferred.",
      );
    }
  }

  return (
    <main className="quest-page">
      <header className="quest-header">
        <div className="quest-heading-copy">
          <h1>Quest board</h1>
          <p>
            Logged in as {activeMember.name}
            {activeMember.trained ? " (trained)" : ""}.
          </p>
        </div>
        <Button onClick={openCreateModal}>Add quest</Button>
      </header>

      {loadError && (
        <p className="quest-notice quest-error" role="alert">
          {loadError}
        </p>
      )}
      {notice && (
        <p className="quest-notice" role="status">
          {notice}
        </p>
      )}

      <QuestOverview
        quests={quests}
        currentMember={activeMember}
        onRequest={requestPlace}
        onConfirm={confirmRequest}
        onEdit={editQuest}
        onCancelQuest={cancelQuest}
        onDelete={removeQuest}
        onTransfer={transferLeadership}
      />

      <Modal
        isOpen={isOpen}
        onClose={closeQuestModal}
        eyebrow="Quest"
        title={editingQuest ? "Edit quest" : "Add quest"}
      >
        <QuestForm
          key={editingQuest?.id ?? "new-quest"}
          member={activeMember}
          initialQuest={editingQuest ?? undefined}
          onSave={saveQuest}
          onCancel={closeQuestModal}
        />
      </Modal>
    </main>
  );
}

export default QuestPage;

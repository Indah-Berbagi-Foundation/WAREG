/* eslint-disable @typescript-eslint/no-explicit-any */
import type { GroupInfo, GroupMember, GroupMembers } from "../types/message";
import { sanitizeString } from "../utils/sanitize";
import { getWPP } from "../utils/wpp";

function firstText(values: unknown[], fallback: string): string {
  const text = values.find((v) => typeof v === "string" && v.trim() !== "");

  return sanitizeString(text, fallback);
}

function getGroupName(group: any): string {
  return firstText(
    [group.attributes?.name, group.attributes?.formattedTitle],
    "Unknown Group",
  );
}

function getActiveGroup(): any | null {
  const chat = getWPP().chat.getActiveChat();

  return chat?.isGroup ? chat : null;
}

async function getOtherParticipants(group: any): Promise<any[]> {
  const participants = await getWPP().group.getParticipants(group.id);

  return participants.filter((p: any) => !p.contact?.isMe);
}

// Members identified by a LID have no phone number in their ID, and WhatsApp
// may not know the number at all. Returns "" in that case, never the LID.
async function getPhoneNumber(participant: any, contact: any): Promise<string> {
  const id = participant.id ?? participant.attributes?.id;

  if (id?.server === "c.us") return id.user;
  if (contact.phoneNumber?.user) return contact.phoneNumber.user;
  if (id?.server !== "lid") return "";

  try {
    const entry = await getWPP().contact.getPnLidEntry(id);

    return entry?.phoneNumber?.id ?? "";
  } catch {
    return "";
  }
}

export async function extractCurrentGroupMembers(): Promise<GroupMembers> {
  const group = getActiveGroup();

  if (!group) {
    throw new Error("Buka grup WhatsApp terlebih dahulu.");
  }

  const participants = await getOtherParticipants(group);

  const members = await Promise.all(
    participants.map(async (p: any): Promise<GroupMember> => {
      const contact = p.attributes?.contact?.attributes ?? {};

      return {
        name: firstText(
          [contact.name, contact.pushname, contact.shortName],
          "(Tanpa Nama)",
        ),
        phoneNumber: await getPhoneNumber(p, contact),
      };
    }),
  );

  return { group_name: getGroupName(group), members };
}

export async function getCurrentGroupInfo(): Promise<GroupInfo> {
  const group = getActiveGroup();

  if (!group) {
    return { isGroup: false };
  }

  return {
    isGroup: true,
    groupName: getGroupName(group),
    totalMember: (await getOtherParticipants(group)).length,
  };
}

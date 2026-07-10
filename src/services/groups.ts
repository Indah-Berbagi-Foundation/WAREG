/* eslint-disable @typescript-eslint/no-explicit-any */
import { sanitizeString } from "../utils/sanitize";
import { getWPP } from "../utils/wpp";

export async function getGroups() {
  const WPP = getWPP();

  const chats = await WPP.chat.list({
    onlyGroups: true,
  });

  return chats;
}

export async function getCurrentGroup() {
  const WPP = getWPP();

  return await WPP.chat.getActiveChat();
}

export async function extractCurrentGroupMembers() {
  const WPP = getWPP();

  const group = await WPP.chat.getActiveChat();

  if (!group.isGroup) {
    throw new Error("Bukan grup");
  }

  const group_name = sanitizeString(
    group.attributes.name ?? group.attributes.formattedTitle,
    "Unknown Group",
  );
  const participants = await WPP.group.getParticipants(group.id);

  const members = participants
    .filter((p: any) => !p.contact.isMe)
    .map((p: any) => {
      const attr = p.attributes.contact.attributes;

      return {
        name: sanitizeString(
          attr.name ?? attr.pushname ?? attr.shortName,
          "(Tanpa Nama)",
        ),
        phoneNumber: attr.phoneNumber.user,
      };
    });

  return {
    group_name: group_name,
    members: members,
  };
}

export async function getCurrentGroupInfo() {
  const WPP = getWPP();

  const group = await WPP.chat.getActiveChat();

  if (!group.isGroup) {
    return {
      isGroup: false,
    };
  }

  const participants = await WPP.group.getParticipants(group.id);

  return {
    isGroup: true,
    groupName: sanitizeString(
      group.attributes.name ?? group.attributes.formattedTitle,
      "Unknown Group",
    ),
    totalMember: participants.filter((p: any) => !p.contact.isMe).length,
  };
}

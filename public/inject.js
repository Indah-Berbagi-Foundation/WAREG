// src/utils/sanitize.ts
function sanitizeString(value, fallback = "null") {
  if (typeof value !== "string") {
    return fallback;
  }
  const text = value.trim();
  return text.length > 0 ? text : fallback;
}

// src/utils/wpp.ts
function getWPP() {
  if (!window.WPP) {
    throw new Error("WPP belum tersedia");
  }
  return window.WPP;
}

// src/services/groups.ts
async function getGroups() {
  const WPP = getWPP();
  const chats = await WPP.chat.list({
    onlyGroups: true
  });
  return chats;
}
async function getCurrentGroup() {
  const WPP = getWPP();
  return await WPP.chat.getActiveChat();
}
async function extractCurrentGroupMembers() {
  const WPP = getWPP();
  const group = await WPP.chat.getActiveChat();
  if (!group.isGroup) {
    throw new Error("Bukan grup");
  }
  const group_name = sanitizeString(
    group.attributes.name ?? group.attributes.formattedTitle,
    "Unknown Group"
  );
  const participants = await WPP.group.getParticipants(group.id);
  const members = participants.filter((p) => !p.contact.isMe).map((p) => {
    const attr = p.attributes.contact.attributes;
    return {
      name: sanitizeString(
        attr.name ?? attr.pushname ?? attr.shortName,
        "(Tanpa Nama)"
      ),
      phoneNumber: attr.phoneNumber.user
    };
  });
  return {
    group_name,
    members
  };
}
async function getCurrentGroupInfo() {
  const WPP = getWPP();
  const group = await WPP.chat.getActiveChat();
  if (!group.isGroup) {
    return {
      isGroup: false
    };
  }
  const participants = await WPP.group.getParticipants(group.id);
  return {
    isGroup: true,
    groupName: sanitizeString(
      group.attributes.name ?? group.attributes.formattedTitle,
      "Unknown Group"
    ),
    totalMember: participants.filter((p) => !p.contact.isMe).length
  };
}

// src/injected/inject.ts
var actions = {
  getGroups,
  getCurrentGroup,
  extractCurrentGroupMembers,
  getCurrentGroupInfo
};
window.addEventListener("message", async (event) => {
  if (event.source !== window) return;
  if (event.data?.type !== "WA_RPC") return;
  const { id, action, payload } = event.data;
  try {
    const fn = actions[action];
    if (!fn) {
      throw new Error(`Action "${action}" tidak ditemukan`);
    }
    const result = await fn(payload);
    window.postMessage(
      {
        type: "WA_RPC_RESULT",
        id,
        success: true,
        data: result
      },
      "*"
    );
  } catch (err) {
    window.postMessage(
      {
        type: "WA_RPC_RESULT",
        id,
        success: false,
        error: err.message
      },
      "*"
    );
  }
});

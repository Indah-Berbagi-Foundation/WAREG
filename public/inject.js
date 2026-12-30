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
    throw new Error("WhatsApp Web belum siap. Tunggu sebentar.");
  }
  if (window.WPP.loader?.isLoggedIn === false) {
    throw new Error("Masuk ke WhatsApp Web terlebih dahulu.");
  }
  return window.WPP;
}

// src/services/groups.ts
function firstText(values, fallback) {
  const text = values.find((v) => typeof v === "string" && v.trim() !== "");
  return sanitizeString(text, fallback);
}
function getGroupName(group) {
  return firstText(
    [group.attributes?.name, group.attributes?.formattedTitle],
    "Unknown Group"
  );
}
function getActiveGroup() {
  const chat = getWPP().chat.getActiveChat();
  return chat?.isGroup ? chat : null;
}
async function getOtherParticipants(group) {
  const participants = await getWPP().group.getParticipants(group.id);
  return participants.filter((p) => !p.contact?.isMe);
}
async function getPhoneNumber(participant, contact) {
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
async function extractCurrentGroupMembers() {
  const group = getActiveGroup();
  if (!group) {
    throw new Error("Buka grup WhatsApp terlebih dahulu.");
  }
  const participants = await getOtherParticipants(group);
  const members = await Promise.all(
    participants.map(async (p) => {
      const contact = p.attributes?.contact?.attributes ?? {};
      return {
        name: firstText(
          [contact.name, contact.pushname, contact.shortName],
          "(Tanpa Nama)"
        ),
        phoneNumber: await getPhoneNumber(p, contact)
      };
    })
  );
  return { group_name: getGroupName(group), members };
}
async function getCurrentGroupInfo() {
  const group = getActiveGroup();
  if (!group) {
    return { isGroup: false };
  }
  return {
    isGroup: true,
    groupName: getGroupName(group),
    totalMember: (await getOtherParticipants(group)).length
  };
}

// src/injected/inject.ts
window.WPPConfig = { ...window.WPPConfig, disableGoogleAnalytics: true };
var actions = /* @__PURE__ */ new Map([
  ["extractCurrentGroupMembers", extractCurrentGroupMembers],
  ["getCurrentGroupInfo", getCurrentGroupInfo]
]);
window.addEventListener("message", async (event) => {
  if (event.source !== window) return;
  if (event.data?.type !== "WA_RPC") return;
  const { id, action } = event.data;
  const reply = (result) => window.postMessage(
    { type: "WA_RPC_RESULT", id, ...result },
    window.location.origin
  );
  try {
    const fn = actions.get(action);
    if (!fn) {
      throw new Error(`Action "${action}" tidak ditemukan`);
    }
    reply({ success: true, data: await fn() });
  } catch (err) {
    reply({
      success: false,
      error: err instanceof Error ? err.message : String(err)
    });
  }
});

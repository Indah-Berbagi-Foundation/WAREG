import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = readFileSync(
  new URL("../public/inject.js", import.meta.url),
  "utf8",
);

function loadPage(WPP) {
  const listeners = [];
  const replies = [];
  const page = {
    WPP,
    location: { origin: "https://web.whatsapp.com" },
    addEventListener: (_type, listener) => listeners.push(listener),
    postMessage: (message, origin) =>
      replies.push({ message: structuredClone(message), origin }),
  };

  new Function("window", source)(page);

  return {
    page,
    async call(action) {
      for (const listener of listeners) {
        await listener({
          source: page,
          data: { type: "WA_RPC", id: "1", action },
        });
      }
      return replies.at(-1);
    },
  };
}

function participant({ id, contact }) {
  return {
    id,
    contact: contact && { isMe: contact.isMe ?? false },
    attributes: { id, contact: contact && { attributes: contact } },
  };
}

const pn = (user) => ({ user, server: "c.us", isLid: () => false });
const lid = (user) => ({ user, server: "lid", isLid: () => true });

function fakeWPP(participants, { chat, lidMap = {} } = {}) {
  return {
    chat: {
      getActiveChat: () => chat,
    },
    group: { getParticipants: async () => participants },
    contact: {
      getPnLidEntry: async (id) => {
        if (lidMap[id.user] === "throw") throw new Error("lookup failed");
        return lidMap[id.user]
          ? { phoneNumber: { id: lidMap[id.user], server: "c.us" } }
          : {};
      },
    },
  };
}

const group = { isGroup: true, id: "1@g.us", attributes: { name: "Tim" } };

test("exports every member even when some have no phone number", async () => {
  const { call } = loadPage(
    fakeWPP(
      [
        participant({ id: pn("6281"), contact: { name: "Ani" } }),
        participant({
          id: lid("901"),
          contact: { name: "Budi", phoneNumber: { user: "6282" } },
        }),
        participant({ id: lid("902"), contact: { pushname: "Citra" } }),
        participant({ id: lid("903"), contact: { name: "" , pushname: "Dodi" } }),
        participant({ id: lid("904"), contact: { name: "Eka" } }),
        participant({ id: pn("6285") }),
        participant({ id: pn("6289"), contact: { name: "Me", isMe: true } }),
      ],
      { chat: group, lidMap: { 902: "6283", 904: "throw" } },
    ),
  );

  const { message } = await call("extractCurrentGroupMembers");

  assert.equal(message.error, undefined);
  assert.deepEqual(message.data.members, [
    { name: "Ani", phoneNumber: "6281" },
    { name: "Budi", phoneNumber: "6282" },
    { name: "Citra", phoneNumber: "6283" },
    { name: "Dodi", phoneNumber: "" },
    { name: "Eka", phoneNumber: "" },
    { name: "(Tanpa Nama)", phoneNumber: "6285" },
  ]);
});

test("reports no group when no chat is open", async () => {
  const { call } = loadPage(fakeWPP([]));
  const { message } = await call("getCurrentGroupInfo");
  assert.deepEqual(message.data, { isGroup: false });
});

test("counts members without the user's own account", async () => {
  const { call } = loadPage(
    fakeWPP(
      [
        participant({ id: pn("6281"), contact: { name: "Ani" } }),
        participant({ id: pn("6289"), contact: { isMe: true } }),
      ],
      { chat: group },
    ),
  );
  const { message } = await call("getCurrentGroupInfo");
  assert.deepEqual(message.data, {
    isGroup: true,
    groupName: "Tim",
    totalMember: 1,
  });
});

test("rejects unknown and inherited action names", async () => {
  const { call } = loadPage(fakeWPP([], { chat: group }));
  for (const action of ["missing", "toString", "constructor"]) {
    const { message } = await call(action);
    assert.equal(message.success, false, action);
  }
});

test("replies only to the WhatsApp origin", async () => {
  const { call } = loadPage(fakeWPP([], { chat: group }));
  const { origin } = await call("getCurrentGroupInfo");
  assert.equal(origin, "https://web.whatsapp.com");
});

test("turns wa-js analytics off before wa-js loads", () => {
  const { page } = loadPage(undefined);
  assert.equal(page.WPPConfig?.disableGoogleAnalytics, true);
});

test("does not touch chat modules before WhatsApp is logged in", async () => {
  const WPP = fakeWPP([], { chat: group });
  let touched = false;
  WPP.loader = { isLoggedIn: false };
  WPP.chat.getActiveChat = () => {
    touched = true;
  };
  const { call } = loadPage(WPP);
  const { message } = await call("getCurrentGroupInfo");
  assert.equal(message.success, false);
  assert.equal(touched, false);
});

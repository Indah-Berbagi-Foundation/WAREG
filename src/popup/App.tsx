import { useEffect, useState } from "react";

import Header from "./components/Header";
import StatusCard, { type WhatsAppStatus } from "./components/StatusCard";
import ActionCard from "./components/ActionCard";
import Footer from "./components/Footer";
import UpdateNotice from "./components/UpdateNotice";

import { addLog } from "../services/log";
import type { GroupInfo, GroupMembers } from "../types/message";
import { callWhatsApp } from "../utils/chrome";
import { downloadCSV } from "../utils/csv";

const POLL_INTERVAL_MS = 1500;

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Terjadi kesalahan.";
}

function App() {
  const [loading, setLoading] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [totalMember, setTotalMember] = useState(0);
  const [whatsapp, setWhatsapp] = useState<WhatsAppStatus>("checking");
  const [problem, setProblem] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    const poll = async () => {
      let info: GroupInfo = { isGroup: false };
      let error = "";

      try {
        info = await callWhatsApp<GroupInfo>("getCurrentGroupInfo");
      } catch (err) {
        error = errorMessage(err);
      }

      if (stopped) return;

      setIsGroup(info.isGroup);
      setGroupName(info.isGroup ? info.groupName : "");
      setTotalMember(info.isGroup ? info.totalMember : 0);
      setWhatsapp(error ? "disconnected" : "connected");
      setProblem(error);

      timer = setTimeout(poll, POLL_INTERVAL_MS);
    };

    void poll();

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  const extract = async () => {
    setLoading(true);
    setMessage("");

    try {
      const data = await callWhatsApp<GroupMembers>(
        "extractCurrentGroupMembers",
      );

      downloadCSV(data.members, `members_of_${data.group_name}`);

      const hidden = data.members.filter((m) => !m.phoneNumber).length;

      if (hidden > 0) {
        setMessage(
          `${hidden} dari ${data.members.length} nomor disembunyikan WhatsApp, jadi kolomnya kosong di CSV.`,
        );
      }

      void addLog("DOWNLOAD_CSV", {
        group_name: data.group_name,
        total_member: data.members.length,
      });
    } catch (err) {
      setMessage(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 min-w-[400px] max-w-[400px]">
      <div className="sticky top-0 z-10 bg-white pt-1 pb-4">
        <Header />
      </div>

      <UpdateNotice />

      <StatusCard
        whatsapp={whatsapp}
        problem={problem}
        isGroup={isGroup}
        groupName={groupName}
        totalMember={totalMember}
      />

      <ActionCard
        loading={loading}
        onExtract={extract}
        isGroup={isGroup}
        message={message}
      />

      <Footer />
    </div>
  );
}

export default App;

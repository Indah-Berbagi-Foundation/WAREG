/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useState } from "react";

import Header from "./components/Header";
import StatusCard from "./components/StatusCard";
import ActionCard from "./components/ActionCard";
import Footer from "./components/Footer";

import { downloadCSV } from "../utils/csv";
import { getCurrentTab } from "../utils/chrome";
import { addLog } from "../services/log";

declare const chrome: any;

function App() {
  const [loading, setLoading] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [totalMember, setTotalMember] = useState(0);

  const fetchGroupInfo = useCallback(async () => {
    try {
      const tab = await getCurrentTab();

      chrome.tabs.sendMessage(
        tab.id!,
        {
          type: "WA_RPC",
          action: "getCurrentGroupInfo",
        },
        (response: any) => {
          if (!response?.success) {
            setIsGroup(false);
            setGroupName("");
            setTotalMember(0);
            return;
          }

          setIsGroup(response.data.isGroup);
          setGroupName(response.data.groupName);
          setTotalMember(response.data.totalMember);
        },
      );
    } catch {
      setIsGroup(false);
    }
  }, []);

  useEffect(() => {
    const initialFetch = setTimeout(fetchGroupInfo, 0);

    const interval = setInterval(fetchGroupInfo, 1000);

    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, [fetchGroupInfo]);

  const extract = async () => {
    setLoading(true);

    try {
      const tab = await getCurrentTab();

      chrome.tabs.sendMessage(
        tab.id!,
        {
          type: "WA_RPC",
          action: "extractCurrentGroupMembers",
        },
        async (response: any) => {
          setLoading(false);

          if (!response?.success) {
            alert(response?.error ?? "Terjadi kesalahan.");
            return;
          }

          const data = response.data;

          downloadCSV(data.members, `members_of_${data.group_name}`);

          await addLog("DOWNLOAD_CSV", {
            group_name: data.group_name,
            total_member: data.members.length,
          });
        },
      );
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="p-4 min-w-[400px] max-w-[400px]">
      <div className="sticky top-0 z-10 bg-white py-4">
        <Header connected={isGroup} />
      </div>

      <StatusCard
        loading={loading}
        isGroup={isGroup}
        groupName={groupName}
        totalMember={totalMember}
      />

      <ActionCard loading={loading} onExtract={extract} isGroup={isGroup} />

      <Footer />
    </div>
  );
}

export default App;

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";

import App from "./App";
import Login from "./components/Login";

import { verifySession } from "../services/session";

declare const chrome: any;

export default function Root() {
  const [loading, setLoading] = useState(true);
  const [logged, setLogged] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const valid = await verifySession();

        if (!valid) {
          await chrome.storage.local.remove(["logged", "userId", "username"]);
          setLogged(false);
        } else {
          setLogged(true);
        }
      } catch (err) {
        console.error("verifySession:", err);

        await chrome.storage.local.remove(["logged", "userId", "username"]);
        setLogged(false);
      } finally {
        setLoading(false);
      }
    };

    void init();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  return logged ? <App /> : <Login onSuccess={() => setLogged(true)} />;
}

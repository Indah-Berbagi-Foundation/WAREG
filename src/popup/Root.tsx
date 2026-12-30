import { useEffect, useState } from "react";

import App from "./App";
import Login from "./components/Login";
import Button from "./components/Button";

import { endSession } from "../services/auth";
import { verifySession } from "../services/session";

type Status = "loading" | "in" | "out" | "error";

export default function Root() {
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const init = async () => {
      try {
        if (await verifySession()) {
          setStatus("in");
          return;
        }

        await endSession();
        setStatus("out");
      } catch (err) {
        // Keep the stored session: being offline is not a logout.
        console.error("verifySession:", err);
        setStatus("error");
      }
    };

    void init();
  }, []);

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="w-80 space-y-4 p-6 text-sm text-slate-700">
        <p role="alert">
          Sesi tidak bisa diperiksa. Periksa koneksi internet, lalu coba lagi.
        </p>
        <Button onClick={() => window.location.reload()}>Coba lagi</Button>
      </div>
    );
  }

  return status === "in" ? <App /> : <Login onSuccess={() => setStatus("in")} />;
}

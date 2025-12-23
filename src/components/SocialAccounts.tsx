import { useEffect, useState } from "react";
import { Facebook, RefreshCcw, Trash2, CheckCircle, AlertTriangle } from "lucide-react";

type ChannelStatus = "connected" | "error" | "pending" | string;

interface Channel {
  id: number;
  name: string;
  platform: string;
  status?: ChannelStatus;
  last_checked?: string | null;
  last_error?: string | null;
}

export function SocialAccounts() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState<number | null>(null);

  const loadChannels = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/api/channels");
      const data = await res.json();
      setChannels(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setChannels([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChannels();

    // clean redirect params
    const params = new URLSearchParams(window.location.search);
    if (params.get("facebook") === "connected") {
      window.history.replaceState({}, "", window.location.pathname);
      loadChannels();
    }
  }, []);

  const verifyChannel = async (id: number) => {
    setVerifyingId(id);
    try {
      await fetch(`http://localhost:4000/api/channels/${id}/verify`, {
        method: "POST",
      });
      await loadChannels();
    } finally {
      setVerifyingId(null);
    }
  };

  const deleteChannel = async (id: number) => {
    if (!confirm("Remove this channel?")) return;
    await fetch(`http://localhost:4000/api/channels/${id}`, { method: "DELETE" });
    loadChannels();
  };

  const badge = (status?: ChannelStatus) => {
    if (status === "connected") {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700">
          <CheckCircle className="w-3 h-3" /> Connected
        </span>
      );
    }
    if (status === "error") {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-amber-100 text-amber-800">
          <AlertTriangle className="w-3 h-3" /> Needs reconnect
        </span>
      );
    }
    return (
      <span className="text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-700">
        {status || "unknown"}
      </span>
    );
  };

  const fbConnected = channels.some((c) => c.platform === "facebook");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Connected Channels</h2>

        <a
          href="http://localhost:4000/auth/facebook"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
        >
          <Facebook className="w-4 h-4" />
          {fbConnected ? "Reconnect Facebook" : "Connect Facebook"}
        </a>
      </div>

      {loading && <div className="text-gray-500">Loading channels…</div>}

      {!loading && channels.length === 0 && (
        <div className="bg-white border rounded-xl p-10 text-center text-gray-600">
          No channels yet. Click “Connect Facebook”.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {channels.map((c) => (
          <div key={c.id} className="bg-white border rounded-xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-gray-900">{c.name}</div>
                <div className="text-xs text-gray-500 capitalize">{c.platform}</div>
              </div>
              {badge(c.status)}
            </div>

            {c.last_checked && (
              <div className="mt-3 text-xs text-gray-500">
                Last checked: {new Date(c.last_checked).toLocaleString()}
              </div>
            )}

            {c.last_error && (
              <div className="mt-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">
                {c.last_error}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={() => verifyChannel(c.id)}
                className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800"
                disabled={verifyingId === c.id}
              >
                <RefreshCcw className="w-4 h-4" />
                {verifyingId === c.id ? "Verifying…" : "Verify"}
              </button>

              <button
                onClick={() => deleteChannel(c.id)}
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
                Remove
              </button>
            </div>

            {c.platform === "facebook" && (
              <div className="mt-3 text-xs text-gray-500 italic">
                Publishing will show “blocked” until Meta approves permissions (App Review).
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

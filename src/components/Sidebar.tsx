import { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';

interface Channel {
  id: number;
  name: string;
  platform: string;
  status?: 'connected' | 'pending' | 'approved';
}

interface SidebarProps {
  selectedChannel: string;
  onSelectChannel: (id: string) => void;
}

export default function Sidebar({
  selectedChannel,
  onSelectChannel,
}: SidebarProps) {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);

  /* =========================
     LOAD CHANNELS
  ========================= */
  const loadChannels = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:4000/api/channels');
      const data = await res.json();
      setChannels(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load channels', err);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     INITIAL LOAD + OAUTH CLEANUP
  ========================= */
  useEffect(() => {
    loadChannels();

    const params = new URLSearchParams(window.location.search);
    if (params.get('facebook') === 'connected') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const facebookChannel = channels.find(
    (c) => c.platform === 'facebook'
  );

  const renderStatusBadge = (channel: Channel) => {
    if (channel.platform !== 'facebook') {
      return (
        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700">
          Connected
        </span>
      );
    }

    if (channel.status === 'approved') {
      return (
        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700">
          Approved
        </span>
      );
    }

    return (
      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-yellow-100 text-yellow-700">
        Pending approval
      </span>
    );
  };

  return (
    <aside className="w-64 bg-white border-r p-4 flex flex-col">
      <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">
        Channels
      </h3>

      <div className="space-y-1 flex-1">
        {/* ALL CHANNELS */}
        <button
          onClick={() => onSelectChannel('all')}
          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
            selectedChannel === 'all'
              ? 'bg-indigo-50 text-indigo-700 font-medium'
              : 'hover:bg-gray-100 text-gray-700'
          }`}
        >
          All Channels
        </button>

        {/* LOADING */}
        {loading && (
          <div className="px-3 py-2 text-xs text-gray-400">
            Loading channels…
          </div>
        )}

        {/* CONNECTED CHANNELS */}
        {!loading &&
          channels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => onSelectChannel(String(channel.id))}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                selectedChannel === String(channel.id)
                  ? 'bg-indigo-50 text-indigo-700 font-medium'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate">{channel.name}</span>
                {renderStatusBadge(channel)}
              </div>
            </button>
          ))}

        {/* EMPTY STATE */}
        {!loading && channels.length === 0 && (
          <div className="px-3 py-2 text-xs text-gray-400">
            No channels connected
          </div>
        )}
      </div>

      {/* CONNECT FACEBOOK */}
      {!facebookChannel && (
        <a
          href="http://localhost:4000/auth/facebook"
          className="mt-4 flex items-center space-x-2 text-sm text-indigo-600 hover:underline"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Connect Facebook</span>
        </a>
      )}

      {/* FACEBOOK CONNECTED NOTICE */}
      {facebookChannel && facebookChannel.status !== 'approved' && (
        <div className="mt-4 text-xs text-gray-500">
          Facebook connected • Posting disabled until Meta approval
        </div>
      )}
    </aside>
  );
}

import { useEffect, useState } from 'react';
import { X, Image, Video, Facebook, AlertTriangle } from 'lucide-react';

interface Channel {
  id: number;
  name: string;
  platform: string;
  status?: string;
}

export function PostComposer({ onClose }: { onClose: () => void }) {
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channelId, setChannelId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('http://localhost:4000/api/channels')
      .then((res) => res.json())
      .then(setChannels)
      .catch(console.error);
  }, []);

  const selectedChannel = channels.find((c) => c.id === channelId);
  const isFacebook = selectedChannel?.platform === 'facebook';
  const facebookPending = isFacebook && selectedChannel?.status === 'connected';

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setFiles(Array.from(e.target.files));
  };

  const handleSubmit = async () => {
    if (!content.trim() || !channelId) {
      alert('Content and channel are required');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('content', content);
    formData.append('status', 'draft'); // 🔒 always draft pre-approval
    formData.append('channel_id', String(channelId));

    files.forEach((file) => {
      formData.append('media', file);
    });

    await fetch('http://localhost:4000/api/posts', {
      method: 'POST',
      body: formData,
    });

    setLoading(false);
    onClose();
    window.location.reload();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-5xl p-6 grid grid-cols-2 gap-6">
        {/* LEFT — COMPOSER */}
        <div>
          <div className="flex justify-between mb-4">
            <h2 className="text-lg font-bold">Create Post</h2>
            <button onClick={onClose}>
              <X />
            </button>
          </div>

          {/* CHANNEL SELECT */}
          <select
            className="w-full border rounded-lg px-3 py-2 mb-3"
            value={channelId ?? ''}
            onChange={(e) => setChannelId(Number(e.target.value))}
          >
            <option value="" disabled>
              Select channel
            </option>
            {channels.map((channel) => (
              <option key={channel.id} value={channel.id}>
                {channel.name} ({channel.platform})
              </option>
            ))}
          </select>

          {/* META STATUS WARNING */}
          {facebookPending && (
            <div className="flex items-start space-x-2 bg-yellow-50 border border-yellow-200 text-yellow-800 p-3 rounded-lg text-sm mb-3">
              <AlertTriangle className="w-4 h-4 mt-0.5" />
              <div>
                <strong>Facebook connected.</strong>
                <br />
                Publishing is disabled until Meta approves permissions.
                You may save drafts and previews.
              </div>
            </div>
          )}

          {/* CONTENT */}
          <textarea
            className="w-full h-32 border rounded-lg p-3 mb-3"
            placeholder="What do you want to share?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          {/* MEDIA */}
          <label className="flex items-center space-x-2 cursor-pointer text-sm mb-3">
            <Image className="w-4 h-4" />
            <span>Add images or videos</span>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              onChange={handleFiles}
            />
          </label>

          {/* ACTIONS */}
          <div className="flex justify-end space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border rounded"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded"
            >
              Save Draft
            </button>
          </div>
        </div>

        {/* RIGHT — FACEBOOK PREVIEW */}
        <div className="border rounded-xl p-4 bg-gray-50">
          <div className="flex items-center space-x-3 mb-3">
            <div className="bg-blue-600 text-white rounded-full p-2">
              <Facebook className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold text-sm">
                {selectedChannel?.name || 'Facebook Page'}
              </div>
              <div className="text-xs text-gray-500">
                Draft preview · Not published
              </div>
            </div>
          </div>

          <p className="text-sm text-gray-800 whitespace-pre-wrap mb-3">
            {content || 'Your post preview will appear here…'}
          </p>

          {files.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {files.map((file, i) =>
                file.type.startsWith('video') ? (
                  <div
                    key={i}
                    className="border rounded-lg p-4 text-center text-xs text-gray-500"
                  >
                    <Video className="mx-auto mb-1" />
                    Video preview
                  </div>
                ) : (
                  <img
                    key={i}
                    src={URL.createObjectURL(file)}
                    className="rounded-lg object-cover"
                  />
                )
              )}
            </div>
          )}

          <div className="mt-3 text-xs text-gray-500 italic">
            Preview only · Posting disabled until Meta approval
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import {
  Clock,
  CheckCircle,
  FileText,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

type PostTab = 'queue' | 'drafts' | 'sent';

interface Post {
  id: number;
  content: string;
  status: 'draft' | 'scheduled' | 'published';
  channel_name?: string | null;
  platform?: string;
  created_at: string;
  scheduled_for?: string | null;
  media?: string | null;
}

export function PostsList({ activeTab }: { activeTab: PostTab }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const statusMap: Record<PostTab, Post['status']> = {
    queue: 'scheduled',
    drafts: 'draft',
    sent: 'published',
  };

  const loadPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/posts');
      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch {
      setPosts([]);
    }
    setLoading(false);
  };

  const deletePost = async (id: number) => {
    if (!confirm('Delete this post?')) return;
    await fetch(`http://localhost:4000/api/posts/${id}`, {
      method: 'DELETE',
    });
    loadPosts();
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const filteredPosts = posts.filter(
    (post) => post.status === statusMap[activeTab]
  );

  const channelColor = (name?: string | null) => {
    if (!name) return 'bg-gray-100 text-gray-700';
    if (name.toLowerCase().includes('facebook'))
      return 'bg-blue-100 text-blue-700';
    return 'bg-emerald-100 text-emerald-700';
  };

  if (loading) {
    return <div className="text-gray-500">Loading posts…</div>;
  }

  if (filteredPosts.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600">
          {activeTab === 'queue' && 'No posts in your queue'}
          {activeTab === 'drafts' && 'No drafts yet'}
          {activeTab === 'sent' && 'No published posts'}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {filteredPosts.map((post) => {
        let mediaFiles: string[] = [];
        try {
          if (post.media) mediaFiles = JSON.parse(post.media);
        } catch {}

        const isFacebook = post.platform === 'facebook';

        return (
          <div
            key={post.id}
            className="bg-white rounded-xl border border-gray-200 p-6"
          >
            {/* HEADER */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                {post.status === 'draft' && (
                  <FileText className="w-5 h-5 text-gray-500" />
                )}
                {post.status === 'scheduled' && (
                  <Clock className="w-5 h-5 text-blue-500" />
                )}
                {post.status === 'published' && (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                )}

                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 capitalize">
                  {post.status}
                </span>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${channelColor(
                    post.channel_name
                  )}`}
                >
                  {post.channel_name ?? 'Unknown Channel'}
                </span>
              </div>

              <button
                onClick={() => deletePost(post.id)}
                className="text-gray-400 hover:text-red-600"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            {/* META REVIEW NOTICE — STEP 6 */}
            {isFacebook && post.status !== 'published' && (
              <div className="space-y-2 bg-amber-50 border border-amber-200 rounded-lg p-4 mb-3">
                <div className="flex items-center gap-2 text-sm text-amber-800 font-medium">
                  <AlertTriangle className="w-4 h-4" />
                  Facebook Publishing Temporarily Disabled
                </div>

                <p className="text-sm text-amber-700">
                  AutoSocial is currently undergoing Meta App Review.
                  Publishing to Facebook Pages will be enabled automatically
                  once approval is granted.
                </p>

                <p className="text-xs text-amber-600 italic">
                  This post is safely stored and will publish automatically
                  after approval.
                </p>
              </div>
            )}

            {/* CONTENT */}
            <p className="text-gray-800 mb-4 whitespace-pre-wrap">
              {post.content}
            </p>

            {/* MEDIA */}
            {mediaFiles.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {mediaFiles.map((url, i) =>
                  url.match(/\.(mp4|webm|mov)$/i) ? (
                    <video
                      key={i}
                      src={`http://localhost:4000${url}`}
                      controls
                      className="rounded-lg"
                    />
                  ) : (
                    <img
                      key={i}
                      src={`http://localhost:4000${url}`}
                      className="rounded-lg object-cover"
                    />
                  )
                )}
              </div>
            )}

            {/* FOOTER */}
            <div className="text-sm text-gray-500">
              Created {new Date(post.created_at).toLocaleString()}
            </div>
          </div>
        );
      })}
    </div>
  );
}

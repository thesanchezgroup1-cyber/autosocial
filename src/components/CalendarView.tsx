import { useEffect, useState } from 'react';

interface Post {
  id: number;
  content: string;
  scheduled_for?: string | null;
  channel_name?: string | null;
}

export function CalendarView() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [draggedPost, setDraggedPost] = useState<Post | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const loadPosts = async () => {
    const res = await fetch('http://localhost:4000/api/posts');
    const data = await res.json();
    setPosts(data);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const scheduledPosts = posts.filter((p) => p.scheduled_for);

  const postsByDay: Record<string, Post[]> = {};

  scheduledPosts.forEach((post) => {
    const day = new Date(post.scheduled_for!)
      .toISOString()
      .split('T')[0];
    postsByDay[day] = postsByDay[day] || [];
    postsByDay[day].push(post);
  });

  const days: (number | null)[] = [];

  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const handleDrop = async (dateKey: string) => {
    if (!draggedPost) return;

    await fetch(
      `http://localhost:4000/api/posts/${draggedPost.id}/schedule`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduled_for: `${dateKey}T09:00:00.000Z`,
        }),
      }
    );

    setDraggedPost(null);
    loadPosts();
  };

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() =>
            setCurrentDate(new Date(year, month - 1, 1))
          }
          className="px-2 py-1 rounded hover:bg-gray-100"
        >
          ◀
        </button>

        <h2 className="text-xl font-bold">
          {currentDate.toLocaleString('default', {
            month: 'long',
            year: 'numeric',
          })}
        </h2>

        <button
          onClick={() =>
            setCurrentDate(new Date(year, month + 1, 1))
          }
          className="px-2 py-1 rounded hover:bg-gray-100"
        >
          ▶
        </button>
      </div>

      {/* CALENDAR GRID */}
      <div className="grid grid-cols-7 gap-2">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
          <div
            key={d}
            className="text-center text-sm font-semibold text-gray-600"
          >
            {d}
          </div>
        ))}

        {days.map((day, i) => {
          if (!day) return <div key={i} />;

          const dateKey = `${year}-${String(month + 1).padStart(
            2,
            '0'
          )}-${String(day).padStart(2, '0')}`;

          const dayPosts = postsByDay[dateKey] || [];

          return (
            <div
              key={i}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(dateKey)}
              onClick={() => setSelectedDay(dateKey)}
              className="border rounded-lg p-2 min-h-[100px] cursor-pointer hover:bg-indigo-50"
            >
              <div className="text-sm font-semibold mb-1">{day}</div>

              {dayPosts.slice(0, 2).map((p) => (
                <div
                  key={p.id}
                  draggable
                  onDragStart={() => setDraggedPost(p)}
                  className="text-xs bg-indigo-100 text-indigo-700 rounded px-1 mb-1 truncate cursor-move"
                >
                  {p.channel_name ?? 'Post'}
                </div>
              ))}

              {dayPosts.length > 2 && (
                <div className="text-xs text-gray-400">
                  +{dayPosts.length - 2} more
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* DAY DETAILS */}
      {selectedDay && (
        <div className="mt-8">
          <h3 className="font-bold mb-3">
            Scheduled for {selectedDay}
          </h3>

          {(postsByDay[selectedDay] || []).map((post) => (
            <div
              key={post.id}
              className="border rounded-lg p-3 mb-2 bg-white"
            >
              <div className="text-sm font-semibold">
                {post.channel_name ?? 'Channel'}
              </div>
              <p className="text-sm text-gray-700 truncate">
                {post.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

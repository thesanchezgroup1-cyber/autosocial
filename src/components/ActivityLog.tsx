import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface Activity {
  id: number;
  action: string;
  details: string | null;
  created_at: string;
}

export function ActivityLog() {
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    fetch('http://localhost:4000/api/activity')
      .then((res) => res.json())
      .then(setActivity)
      .catch(console.error);
  }, []);

  if (activity.length === 0) {
    return (
      <div className="bg-white border rounded-xl p-6 text-gray-500">
        No activity yet
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-xl">
      <div className="px-6 py-4 border-b font-semibold text-gray-800">
        Activity Log
      </div>

      <ul className="divide-y">
        {activity.map((item) => (
          <li key={item.id} className="px-6 py-4 flex gap-3">
            <Clock className="w-4 h-4 text-gray-400 mt-1" />
            <div>
              <div className="text-sm font-medium text-gray-800">
                {item.action.replaceAll('_', ' ')}
              </div>
              {item.details && (
                <div className="text-sm text-gray-500">
                  {item.details}
                </div>
              )}
              <div className="text-xs text-gray-400 mt-1">
                {new Date(item.created_at).toLocaleString()}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

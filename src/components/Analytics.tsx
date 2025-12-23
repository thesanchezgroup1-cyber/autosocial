import {
  BarChart3,
  Eye,
  ThumbsUp,
  MessageCircle,
  Share2,
  AlertTriangle,
} from 'lucide-react';

export function Analytics() {
  const metrics = [
    {
      label: 'Views',
      value: '—',
      icon: Eye,
    },
    {
      label: 'Likes',
      value: '—',
      icon: ThumbsUp,
    },
    {
      label: 'Comments',
      value: '—',
      icon: MessageCircle,
    },
    {
      label: 'Shares',
      value: '—',
      icon: Share2,
    },
  ];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center gap-3">
        <BarChart3 className="w-6 h-6 text-indigo-600" />
        <h2 className="text-2xl font-bold text-gray-900">
          Analytics Overview
        </h2>
      </div>

      {/* META NOTICE */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800">
        <AlertTriangle className="w-5 h-5 mt-0.5" />
        <div className="text-sm">
          Facebook analytics are unavailable until Meta permissions are approved.
          This dashboard will automatically populate once access is granted.
        </div>
      </div>

      {/* METRICS GRID */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="bg-white border border-gray-200 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-3">
              <metric.icon className="w-5 h-5 text-gray-400" />
              <span className="text-xs text-gray-400 uppercase">
                Facebook
              </span>
            </div>
            <div className="text-3xl font-bold text-gray-400">
              {metric.value}
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {metric.label}
            </div>
          </div>
        ))}
      </div>

      {/* FOOTER NOTE */}
      <div className="text-sm text-gray-500 italic">
        Analytics shown here are placeholders only. No Facebook data is being
        requested or stored prior to Meta approval.
      </div>
    </div>
  );
}

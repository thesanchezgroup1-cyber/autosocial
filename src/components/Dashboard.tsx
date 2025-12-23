import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Calendar,
  BarChart3,
  Users,
  PenSquare,
} from 'lucide-react';

import TopBar from './TopBar';
import Sidebar from './Sidebar';

import { PostComposer } from './PostComposer';
import { PostsList } from './PostsList';
import { CalendarView } from './CalendarView';
import { SocialAccounts } from './SocialAccounts';
import { Analytics } from './Analytics';

type View = 'posts' | 'calendar' | 'accounts' | 'analytics';
type PostTab = 'queue' | 'drafts' | 'sent';

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [currentView, setCurrentView] = useState<View>('posts');
  const [showComposer, setShowComposer] = useState(false);
  const [activeTab, setActiveTab] = useState<PostTab>('queue');

  /* =========================
     ✅ FACEBOOK CONNECT HANDLER
  ========================= */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get('facebook') === 'connected') {
      // Clean URL (prevents infinite reload)
      window.history.replaceState({}, '', '/dashboard');

      // Force refresh so channels appear immediately
      window.location.reload();
    }
  }, []);

  /* =========================
     RESET TABS WHEN LEAVING POSTS
  ========================= */
  useEffect(() => {
    if (currentView !== 'posts') {
      setActiveTab('queue');
    }
  }, [currentView]);

  const navigation = [
    { id: 'posts' as View, name: 'Posts', icon: LayoutDashboard },
    { id: 'calendar' as View, name: 'Calendar', icon: Calendar },
    { id: 'accounts' as View, name: 'Accounts', icon: Users },
    { id: 'analytics' as View, name: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top navigation */}
      <TopBar />

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          navigation={navigation}
          currentView={currentView}
          onChangeView={setCurrentView}
          onLogout={onLogout}
        />

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          <div className="p-8">
            {/* Page header */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">
                  {navigation.find((n) => n.id === currentView)?.name}
                </h2>
                <p className="text-gray-600 mt-1">
                  {currentView === 'posts' &&
                    'Plan, schedule, and publish your social media posts across all channels'}
                  {currentView === 'calendar' &&
                    'Visualize your posting schedule across platforms'}
                  {currentView === 'accounts' &&
                    'Connect and manage your social media channels'}
                  {currentView === 'analytics' &&
                    'Analyze performance and engagement across platforms'}
                </p>
              </div>

              {(currentView === 'posts' || currentView === 'calendar') && (
                <button
                  onClick={() => setShowComposer(true)}
                  className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold shadow-sm"
                >
                  <PenSquare className="w-5 h-5" />
                  <span>Create Post</span>
                </button>
              )}
            </div>

            {/* Buffer-style tabs */}
            {currentView === 'posts' && (
              <div className="border-b border-gray-200 mb-6">
                <div className="flex space-x-6 text-sm font-medium">
                  {(['queue', 'drafts', 'sent'] as PostTab[]).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`pb-3 border-b-2 capitalize ${
                        activeTab === tab
                          ? 'border-indigo-600 text-indigo-600'
                          : 'border-transparent text-gray-600 hover:text-indigo-600'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Views */}
            {currentView === 'posts' && <PostsList activeTab={activeTab} />}
            {currentView === 'calendar' && <CalendarView />}
            {currentView === 'accounts' && <SocialAccounts />}
            {currentView === 'analytics' && <Analytics />}
          </div>
        </main>
      </div>

      {/* Composer */}
      {showComposer && (
        <PostComposer onClose={() => setShowComposer(false)} />
      )}
    </div>
  );
}

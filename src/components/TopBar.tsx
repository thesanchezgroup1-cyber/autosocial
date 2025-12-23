import { Plus, Bell, User } from 'lucide-react';

export default function TopBar() {
  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      {/* Left */}
      <div className="flex items-center space-x-8">
        <span className="text-xl font-bold text-indigo-600">
          AutoSocial
        </span>

        <nav className="hidden md:flex space-x-6 text-sm font-medium text-gray-600">
          <button className="text-indigo-600 border-b-2 border-indigo-600 pb-1">
            Publish
          </button>
          <button className="hover:text-gray-900">Analyze</button>
          <button className="hover:text-gray-900">Community</button>
        </nav>
      </div>

      {/* Right */}
      <div className="flex items-center space-x-4">
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 text-sm">
          <Plus className="w-4 h-4" />
          <span>New</span>
        </button>

        <Bell className="w-5 h-5 text-gray-500 cursor-pointer" />
        <User className="w-6 h-6 text-gray-500 cursor-pointer" />
      </div>
    </header>
  );
}

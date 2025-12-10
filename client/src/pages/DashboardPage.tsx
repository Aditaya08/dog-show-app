import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { showService } from '../services/showService';

export default function DashboardPage() {
  const [shows, setShows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalShows: 0,
    upcomingShows: 0,
    openShows: 0,
    totalEntries: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const showsData = await showService.getAllShows();
      setShows(showsData);
      
      setStats({
        totalShows: showsData.length,
        upcomingShows: showsData.filter((s: any) => s.status === 'UPCOMING').length,
        openShows: showsData.filter((s: any) => s.status === 'OPEN_FOR_ENTRIES').length,
        totalEntries: showsData.reduce((sum: number, s: any) => sum + (s.currentEntries || 0), 0),
      });
    } catch (err) {
      console.error('Error loading shows:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">🏆 Dog Show Manager</h1>
          <div className="flex items-center gap-4">
            <button className="text-gray-600 hover:text-gray-900">🔔</button>
            <button 
              onClick={handleLogout}
              className="text-gray-600 hover:text-gray-900"
            >
              👤 {user.firstName || 'Admin'}
            </button>
          </div>
        </div>
      </nav>
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Total Shows</div>
            <div className="text-3xl font-bold text-gray-900">{stats.totalShows}</div>
            <div className="text-sm text-green-600 mt-1">All time</div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Upcoming Shows</div>
            <div className="text-3xl font-bold text-gray-900">{stats.upcomingShows}</div>
            <div className="text-sm text-blue-600 mt-1">Scheduled</div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Open for Entries</div>
            <div className="text-3xl font-bold text-gray-900">{stats.openShows}</div>
            <div className="text-sm text-green-600 mt-1">Accepting entries</div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Total Entries</div>
            <div className="text-3xl font-bold text-gray-900">{stats.totalEntries}</div>
            <div className="text-sm text-gray-600 mt-1">All shows</div>
          </div>
        </div>
        
        {/* Shows List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b flex justify-between items-center">
            <h3 className="text-lg font-semibold">Upcoming Shows</h3>
            <Link
              to="/shows/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              + Create New Show
            </Link>
          </div>
          
          {loading ? (
            <div className="px-6 py-8 text-center text-gray-600">Loading...</div>
          ) : shows.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-600">
              No shows found. Create your first show!
            </div>
          ) : (
            <div className="divide-y">
              {shows.map(show => (
                <Link
                  key={show.id}
                  to={`/show/${show.id}`}
                  className="block px-6 py-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold text-gray-900">{show.showName}</h4>
                      <p className="text-sm text-gray-600">
                        📅 {new Date(show.showDate).toLocaleDateString()} | 📍 {show.venue}, {show.city}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      show.status === 'OPEN_FOR_ENTRIES' 
                        ? 'bg-green-100 text-green-800'
                        : show.status === 'ONGOING'
                        ? 'bg-blue-100 text-blue-800'
                        : show.status === 'COMPLETED'
                        ? 'bg-gray-100 text-gray-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {show.status.replace('_', ' ')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


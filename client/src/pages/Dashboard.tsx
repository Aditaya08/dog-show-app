import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { showService } from '../services/showService';
import { registrationService } from '../services/registrationService';
import { awardService } from '../services/awardService';
import { useAuth } from '../context/AuthContext';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    upcomingShows: 0,
    ongoingShows: 0,
    totalRegistrations: 0,
    totalAwards: 0,
  });
  const [upcomingShows, setUpcomingShows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const shows = await showService.getAll();
        const registrations = await registrationService.getAll();
        const awards = await awardService.getAll();

        const upcoming = shows.filter((s) => s.status === 'Upcoming');
        const ongoing = shows.filter((s) => s.status === 'Ongoing');

        setStats({
          upcomingShows: upcoming.length,
          ongoingShows: ongoing.length,
          totalRegistrations: registrations.length,
          totalAwards: awards.length,
        });

        setUpcomingShows(upcoming.slice(0, 5));
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back, {user?.username}!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming Shows</p>
              <p className="text-3xl font-bold text-primary-600 mt-2">
                {stats.upcomingShows}
              </p>
            </div>
            <div className="text-4xl">🏆</div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ongoing Shows</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {stats.ongoingShows}
              </p>
            </div>
            <div className="text-4xl">📅</div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Registrations</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {stats.totalRegistrations}
              </p>
            </div>
            <div className="text-4xl">🐕</div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Awards</p>
              <p className="text-3xl font-bold text-gold-600 mt-2">
                {stats.totalAwards}
              </p>
            </div>
            <div className="text-4xl">🏅</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Upcoming Shows</h2>
            <Link to="/shows" className="text-primary-600 hover:text-primary-700 text-sm">
              View All
            </Link>
          </div>
          {upcomingShows.length > 0 ? (
            <div className="space-y-3">
              {upcomingShows.map((show) => (
                <div key={show.id} className="border-l-4 border-primary-500 pl-4 py-2">
                  <h3 className="font-semibold">{show.show_name}</h3>
                  <p className="text-sm text-gray-600">
                    {new Date(show.show_date).toLocaleDateString()} • {show.venue}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No upcoming shows</p>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link
              to="/shows"
              className="p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors text-center"
            >
              <div className="text-3xl mb-2">🏆</div>
              <div className="font-medium">Manage Shows</div>
            </Link>
            <Link
              to="/dogs"
              className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-center"
            >
              <div className="text-3xl mb-2">🐕</div>
              <div className="font-medium">Register Dog</div>
            </Link>
            <Link
              to="/awards"
              className="p-4 bg-gold-50 rounded-lg hover:bg-gold-100 transition-colors text-center"
            >
              <div className="text-3xl mb-2">🏅</div>
              <div className="font-medium">View Awards</div>
            </Link>
            {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
              <Link
                to="/reports"
                className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors text-center"
              >
                <div className="text-3xl mb-2">📈</div>
                <div className="font-medium">Reports</div>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;




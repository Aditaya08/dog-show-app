import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { showService } from '../services/showService';
import { registrationService } from '../services/registrationService';

export default function ShowDetailsPage() {
  const { showId } = useParams<{ showId: string }>();
  const navigate = useNavigate();
  const [show, setShow] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dogCount, setDogCount] = useState(0);
  const [judgedCount, setJudgedCount] = useState(0);

  useEffect(() => {
    if (showId) {
      loadShowData();
    }
  }, [showId]);

  const loadShowData = async () => {
    try {
      const showData = await showService.getShowById(showId!);
      setShow(showData);
      
      // Get registration count
      const registrations = await registrationService.getRegistrationsByShow(showId!);
      setDogCount(registrations.length);
      
      // Count breeds with awards
      const breedsWithAwards = new Set();
      registrations.forEach((reg: any) => {
        if (reg.awards && reg.awards.length > 0) {
          breedsWithAwards.add(reg.breedName || reg.breed?.name);
        }
      });
      setJudgedCount(breedsWithAwards.size);
    } catch (err) {
      console.error('Error loading show:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!show) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600 mb-4">Show not found</div>
          <Link to="/dashboard" className="text-blue-600 hover:text-blue-700">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const actions = [
    {
      icon: '📝',
      title: 'List Dogs',
      description: 'Register & manage dogs in Excel-style spreadsheet',
      link: `/show/${showId}/dogs`,
      stats: `${dogCount} dogs registered`
    },
    {
      icon: '🏆',
      title: 'Judge Awards',
      description: 'Enter BOB, RBOB, CC, RCC awards in grid format',
      link: `/show/${showId}/awards`,
      stats: `${judgedCount} breeds judged`
    },
    {
      icon: '📋',
      title: 'Catalog',
      description: 'Generate show catalog & print documents',
      link: `/show/${showId}/catalog`,
      stats: 'Last: 2 days ago'
    },
    {
      icon: '📊',
      title: 'Reports',
      description: 'View entry lists, results, analytics',
      link: `/show/${showId}/reports`,
      stats: ''
    },
  ];

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN_FOR_ENTRIES':
        return 'bg-green-100 text-green-800';
      case 'ONGOING':
        return 'bg-blue-100 text-blue-800';
      case 'COMPLETED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b px-4 py-4">
        <Link to="/dashboard" className="text-blue-600 hover:text-blue-700">
          ← Back to Dashboard
        </Link>
      </nav>
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {show.showName}
          </h1>
          <p className="text-gray-600">
            📅 {formatDate(show.showDate)} | 📍 {show.venue}, {show.city}, {show.state}
          </p>
          <div className="mt-3">
            <span className={`inline-block px-3 py-1 rounded-full text-sm ${getStatusColor(show.status)}`}>
              🟢 {show.status.replace('_', ' ')}
            </span>
          </div>
        </div>
        
        <h2 className="text-xl font-semibold mb-4">What would you like to do?</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {actions.map(action => (
            <Link
              key={action.title}
              to={action.link}
              className="bg-white rounded-lg shadow hover:shadow-lg transition-all p-6 group"
            >
              <div className="text-4xl mb-3">{action.icon}</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600">
                {action.title}
              </h3>
              <p className="text-gray-600 mb-3">{action.description}</p>
              {action.stats && (
                <p className="text-sm text-gray-500">{action.stats}</p>
              )}
              <div className="mt-4 text-blue-600 font-medium">
                Open →
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}


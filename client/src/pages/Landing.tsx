import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-white mb-4">
            🐕 Dog Show Management
          </h1>
          <p className="text-xl text-primary-100 mb-8">
            Comprehensive system for managing dog shows, registrations, and awards
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md mx-auto">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Get Started
          </h2>
          <div className="space-y-4">
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors font-medium text-lg"
            >
              Admin Login
            </button>
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium text-lg"
            >
              User Login
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          <div className="bg-white bg-opacity-10 backdrop-blur rounded-lg p-6 text-white">
            <div className="text-4xl mb-4">🏆</div>
            <h3 className="font-semibold mb-2">Show Management</h3>
            <p className="text-sm text-primary-100">
              Create and manage dog shows with ease
            </p>
          </div>
          <div className="bg-white bg-opacity-10 backdrop-blur rounded-lg p-6 text-white">
            <div className="text-4xl mb-4">🐕</div>
            <h3 className="font-semibold mb-2">Dog Registration</h3>
            <p className="text-sm text-primary-100">
              Auto-classification by breed, age, and group
            </p>
          </div>
          <div className="bg-white bg-opacity-10 backdrop-blur rounded-lg p-6 text-white">
            <div className="text-4xl mb-4">🏅</div>
            <h3 className="font-semibold mb-2">Awards System</h3>
            <p className="text-sm text-primary-100">
              Track and manage show awards efficiently
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;




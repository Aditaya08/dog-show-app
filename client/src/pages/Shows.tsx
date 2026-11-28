import React, { useState, useEffect } from 'react';
import { showService, Show } from '../services/showService';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const Shows: React.FC = () => {
  const { user } = useAuth();
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'Upcoming' | 'Ongoing' | 'Completed'>('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingShow, setEditingShow] = useState<Show | null>(null);
  const [formData, setFormData] = useState<{
    show_name: string;
    show_date: string;
    venue: string;
    city: string;
    state: string;
    country: string;
    show_type: 'Championship' | 'Open' | 'Specialty';
    status: Show['status'];
  }>({
    show_name: '',
    show_date: '',
    venue: '',
    city: '',
    state: '',
    country: '',
    show_type: 'Championship' as 'Championship' | 'Open' | 'Specialty',
    status: 'Upcoming',
  });

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    fetchShows();
  }, [filter, search]);

  const fetchShows = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      if (filter !== 'all') filters.status = filter;
      if (search) filters.search = search;
      const data = await showService.getAll(filters);
      setShows(data);
    } catch (error) {
      toast.error('Failed to fetch shows');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingShow) {
        await showService.update(editingShow.id, formData);
        toast.success('Show updated successfully');
      } else {
        await showService.create(formData);
        toast.success('Show created successfully');
      }
      setShowModal(false);
      resetForm();
      fetchShows();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save show');
    }
  };

  const handleEdit = (show: Show) => {
    setEditingShow(show);
    setFormData({
      show_name: show.show_name,
      show_date: show.show_date.split('T')[0],
      venue: show.venue || '',
      city: show.city || '',
      state: show.state || '',
      country: show.country || '',
      show_type: show.show_type || 'Championship',
      status: show.status,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this show?')) return;
    try {
      await showService.delete(id);
      toast.success('Show deleted successfully');
      fetchShows();
    } catch (error) {
      toast.error('Failed to delete show');
    }
  };

  const resetForm = () => {
    setEditingShow(null);
    setFormData({
      show_name: '',
      show_date: '',
      venue: '',
      city: '',
      state: '',
      country: '',
      show_type: 'Championship',
      status: 'Upcoming',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return 'bg-blue-100 text-blue-800';
      case 'Ongoing':
        return 'bg-green-100 text-green-800';
      case 'Completed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shows</h1>
          <p className="text-gray-600 mt-1">Manage dog shows</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="btn-primary"
          >
            + New Show
          </button>
        )}
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="input-field sm:w-auto"
          >
            <option value="all">All Shows</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
          <input
            type="text"
            placeholder="Search shows..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field flex-1"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Show Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Venue</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                {isAdmin && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {shows.map((show) => (
                <tr key={show.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{show.show_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(show.show_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{show.venue}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{show.show_type}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(show.status)}`}>
                      {show.status}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button onClick={() => handleEdit(show)} className="text-primary-600 hover:text-primary-900">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(show.id)} className="text-red-600 hover:text-red-900">
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">{editingShow ? 'Edit Show' : 'New Show'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Show Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.show_name}
                    onChange={(e) => setFormData({ ...formData, show_name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.show_date}
                    onChange={(e) => setFormData({ ...formData, show_date: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Venue</label>
                  <input
                    type="text"
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select
                    value={formData.show_type}
                    onChange={(e) => setFormData({ ...formData, show_type: e.target.value as any })}
                    className="input-field"
                  >
                    <option value="Championship">Championship</option>
                    <option value="Open">Open</option>
                    <option value="Specialty">Specialty</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="input-field"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingShow ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shows;




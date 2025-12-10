import React, { useState, useEffect } from 'react';
import { registrationService, Registration } from '../services/registrationService';
import { showService } from '../services/showService';
import { toast } from 'react-toastify';

const Registrations: React.FC = () => {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [shows, setShows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterShow, setFilterShow] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchData();
  }, [filterShow, filterStatus]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [regs, showsData] = await Promise.all([
        registrationService.getAll({ showId: filterShow || undefined, status: filterStatus || undefined }),
        showService.getAll(),
      ]);
      setRegistrations(regs);
      setShows(showsData);
    } catch (error) {
      toast.error('Failed to fetch registrations');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold">Registrations</h1><p className="text-gray-600 mt-1">Manage dog registrations</p></div>
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <select value={filterShow} onChange={(e) => setFilterShow(e.target.value)} className="input-field sm:w-auto">
            <option value="">All Shows</option>
            {shows.map((s) => <option key={s.id} value={s.id}>{s.show_name}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field sm:w-auto">
            <option value="">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Registered">Registered</option>
            <option value="Approved">Approved</option>
            <option value="Withdrawn">Withdrawn</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50"><tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exhibit #</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dog</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Show</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Group</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr></thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {registrations.map((reg) => (
                <tr key={reg.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{reg.exhibit_number}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{reg.dog?.dog_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{reg.show?.show_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">Group {reg.breed_group || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{reg.age_class || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap"><span className={`px-2 py-1 rounded-full text-xs ${reg.status === 'Approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{reg.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Registrations;

import React, { useState, useEffect } from 'react';
import { awardService, Award, CreateAwardInput } from '../services/awardService';
import { showService } from '../services/showService';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const Awards: React.FC = () => {
  const { user } = useAuth();
  const [awards, setAwards] = useState<Award[]>([]);
  const [shows, setShows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterShow, setFilterShow] = useState('');
  const [formData, setFormData] = useState<CreateAwardInput>({
    show_id: '', award_type: 'BOB', exhibitNumber: '', judged_by: '', ring_number: '', notes: '',
  });
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    fetchData();
  }, [filterShow]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [awardsData, showsData] = await Promise.all([
        awardService.getAll({ showId: filterShow || undefined }),
        showService.getAll(),
      ]);
      setAwards(awardsData);
      setShows(showsData);
    } catch (error) {
      toast.error('Failed to fetch awards');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await awardService.create(formData);
      toast.success('Award created successfully');
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create award');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this award?')) return;
    try {
      await awardService.delete(id);
      toast.success('Award deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const resetForm = () => {
    setFormData({ show_id: '', award_type: 'BOB', exhibitNumber: '', judged_by: '', ring_number: '', notes: '' });
  };

  if (loading) return <div className="text-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div><h1 className="text-3xl font-bold">Awards</h1><p className="text-gray-600 mt-1">Manage show awards</p></div>
        {isAdmin && <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">+ New Award</button>}
      </div>
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <select value={filterShow} onChange={(e) => setFilterShow(e.target.value)} className="input-field sm:w-auto">
            <option value="">All Shows</option>
            {shows.map((s) => <option key={s.id} value={s.id}>{s.show_name}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {awards.map((award) => (
            <div key={award.id} className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-gold-600">{award.award_type}</h3>
                {isAdmin && <button onClick={() => handleDelete(award.id)} className="text-red-600 text-sm">Delete</button>}
              </div>
              <p className="font-semibold">{award.dog?.dog_name}</p>
              <p className="text-sm text-gray-600">Exhibit: {award.registration?.exhibit_number}</p>
              <p className="text-sm text-gray-600">Judge: {award.judged_by || 'N/A'}</p>
              <p className="text-sm text-gray-500 mt-2">{award.show?.show_name}</p>
            </div>
          ))}
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-4">Create Award</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Show *</label>
                <select required value={formData.show_id} onChange={(e) => setFormData({ ...formData, show_id: e.target.value })} className="input-field">
                  <option value="">Select Show</option>
                  {shows.map((s) => <option key={s.id} value={s.id}>{s.show_name}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium mb-1">Exhibit Number *</label>
                <input type="text" required value={formData.exhibitNumber} onChange={(e) => setFormData({ ...formData, exhibitNumber: e.target.value })} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Award Type *</label>
                <select required value={formData.award_type} onChange={(e) => setFormData({ ...formData, award_type: e.target.value as any })} className="input-field">
                  <option value="BOB">BOB</option>
                  <option value="RBOB">RBOB</option>
                  <option value="CC">CC</option>
                  <option value="RCC">RCC</option>
                  <option value="BOS">BOS</option>
                  <option value="GROUP_1">GROUP 1</option>
                  <option value="GROUP_2">GROUP 2</option>
                  <option value="GROUP_3">GROUP 3</option>
                  <option value="GROUP_4">GROUP 4</option>
                  <option value="BIS">BIS</option>
                  <option value="RBIS">RBIS</option>
                </select></div>
              <div><label className="block text-sm font-medium mb-1">Judge</label>
                <input type="text" value={formData.judged_by} onChange={(e) => setFormData({ ...formData, judged_by: e.target.value })} className="input-field" /></div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Awards;

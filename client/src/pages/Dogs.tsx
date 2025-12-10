import React, { useState, useEffect } from 'react';
import { dogService, Dog, CreateDogInput } from '../services/dogService';
import { showService } from '../services/showService';
import { registrationService } from '../services/registrationService';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const Dogs: React.FC = () => {
  const { user } = useAuth();
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [breeds, setBreeds] = useState<string[]>([]);
  const [shows, setShows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [registrationModal, setRegistrationModal] = useState(false);
  const [selectedDog, setSelectedDog] = useState<Dog | null>(null);
  const [search, setSearch] = useState('');
  const [filterBreed, setFilterBreed] = useState('');
  const [formData, setFormData] = useState<CreateDogInput>({
    dog_name: '', breed: '', date_of_birth: '', gender: 'Male', color: '',
    microchip_number: '', registration_number: '', owner_name: '', owner_address: '',
    owner_phone: '', owner_email: '', breeder_name: '', sire_info: '', dam_info: '',
  });
  const [regData, setRegData] = useState({ show_id: '', dog_id: '' });

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dogsData, breedsData, showsData] = await Promise.all([
        dogService.getAll({ search, breed: filterBreed }),
        dogService.getBreeds(),
        showService.getAll(),
      ]);
      setDogs(dogsData);
      setBreeds(breedsData.breeds || []);
      setShows(showsData);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (search || filterBreed) fetchData();
  }, [search, filterBreed]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dogService.create(formData);
      toast.success('Dog registered successfully');
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to register dog');
    }
  };

  const handleRegister = async () => {
    try {
      await registrationService.create({ ...regData, autoAssignGroup: true, autoAssignClass: true });
      toast.success('Dog registered for show successfully');
      setRegistrationModal(false);
      setSelectedDog(null);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to register');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this dog?')) return;
    try {
      await dogService.delete(id);
      toast.success('Dog deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const resetForm = () => {
    setFormData({
      dog_name: '', breed: '', date_of_birth: '', gender: 'Male', color: '',
      microchip_number: '', registration_number: '', owner_name: '', owner_address: '',
      owner_phone: '', owner_email: '', breeder_name: '', sire_info: '', dam_info: '',
    });
  };

  if (loading) return <div className="text-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div><h1 className="text-3xl font-bold">Dogs</h1><p className="text-gray-600 mt-1">Manage dog registrations</p></div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">+ Register Dog</button>
      </div>
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field flex-1" />
          <select value={filterBreed} onChange={(e) => setFilterBreed(e.target.value)} className="input-field sm:w-auto">
            <option value="">All Breeds</option>
            {breeds.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50"><tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Breed</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Owner</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">DOB</th>
              {isAdmin && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>}
            </tr></thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dogs.map((dog) => (
                <tr key={dog.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{dog.dog_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{dog.breed}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{dog.owner_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{new Date(dog.date_of_birth).toLocaleDateString()}</td>
                  {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      <button onClick={() => { setSelectedDog(dog); setRegData({ ...regData, dog_id: dog.id }); setRegistrationModal(true); }} className="text-primary-600">Register</button>
                      <button onClick={() => handleDelete(dog.id)} className="text-red-600">Delete</button>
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
          <div className="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Register Dog</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Dog Name *</label>
                  <input type="text" required value={formData.dog_name} onChange={(e) => setFormData({ ...formData, dog_name: e.target.value })} className="input-field" /></div>
                <div><label className="block text-sm font-medium mb-1">Breed *</label>
                  <select required value={formData.breed} onChange={(e) => setFormData({ ...formData, breed: e.target.value })} className="input-field">
                    <option value="">Select Breed</option>
                    {breeds.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Date of Birth *</label>
                  <input type="date" required value={formData.date_of_birth} onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })} className="input-field" /></div>
                <div><label className="block text-sm font-medium mb-1">Gender</label>
                  <select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })} className="input-field">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Owner Name *</label>
                  <input type="text" required value={formData.owner_name} onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })} className="input-field" /></div>
                <div><label className="block text-sm font-medium mb-1">Owner Email</label>
                  <input type="email" value={formData.owner_email} onChange={(e) => setFormData({ ...formData, owner_email: e.target.value })} className="input-field" /></div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Register</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {registrationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-4">Register for Show</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Select Show *</label>
                <select required value={regData.show_id} onChange={(e) => setRegData({ ...regData, show_id: e.target.value })} className="input-field">
                  <option value="">Select Show</option>
                  {shows.map((s) => <option key={s.id} value={s.id}>{s.show_name}</option>)}
                </select></div>
              <div className="flex justify-end space-x-3 pt-4">
                <button onClick={() => setRegistrationModal(false)} className="btn-secondary">Cancel</button>
                <button onClick={handleRegister} className="btn-primary">Register</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dogs;

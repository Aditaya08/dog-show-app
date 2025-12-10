import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import { showService } from '../services/showService';

const Reports: React.FC = () => {
  const [shows, setShows] = useState<any[]>([]);
  const [selectedShow, setSelectedShow] = useState('');
  const [breedDistribution, setBreedDistribution] = useState<any[]>([]);
  const [classDistribution, setClassDistribution] = useState<any[]>([]);
  const [groupDistribution, setGroupDistribution] = useState<any[]>([]);
  const [awardsSummary, setAwardsSummary] = useState<any>(null);

  useEffect(() => {
    fetchShows();
  }, []);

  useEffect(() => {
    if (selectedShow) fetchReports();
  }, [selectedShow]);

  const fetchShows = async () => {
    const data = await showService.getAll();
    setShows(data);
  };

  const fetchReports = async () => {
    const [breed, classDist, group, awards] = await Promise.all([
      reportService.getBreedDistribution(selectedShow),
      reportService.getClassDistribution(selectedShow),
      reportService.getGroupDistribution(selectedShow),
      reportService.getAwardsSummary(selectedShow),
    ]);
    setBreedDistribution(breed);
    setClassDistribution(classDist);
    setGroupDistribution(group);
    setAwardsSummary(awards);
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold">Reports</h1><p className="text-gray-600 mt-1">View show statistics and reports</p></div>
      <div className="card">
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Select Show</label>
          <select value={selectedShow} onChange={(e) => setSelectedShow(e.target.value)} className="input-field sm:w-auto">
            <option value="">All Shows</option>
            {shows.map((s) => <option key={s.id} value={s.id}>{s.show_name}</option>)}
          </select>
        </div>
        {selectedShow && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="font-semibold mb-4">Breed Distribution</h3>
              <div className="space-y-2">
                {breedDistribution.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between">
                    <span>{item.breed}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 className="font-semibold mb-4">Class Distribution</h3>
              <div className="space-y-2">
                {classDistribution.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between">
                    <span>Class {item.age_class}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 className="font-semibold mb-4">Group Distribution</h3>
              <div className="space-y-2">
                {groupDistribution.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between">
                    <span>Group {item.breed_group}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 className="font-semibold mb-4">Awards Summary</h3>
              <div className="space-y-2">
                <div className="font-semibold mb-2">Total Awards: {awardsSummary?.totalAwards || 0}</div>
                {awardsSummary?.byType?.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between">
                    <span>{item.award_type}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;

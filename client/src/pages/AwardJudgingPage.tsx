import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import AwardCell from '../components/AwardCell';
import { awardService } from '../services/awardService';
import { breedService } from '../services/breedService';
import { registrationService } from '../services/registrationService';
import { showService } from '../services/showService';

export default function AwardJudgingPage() {
  const { showId } = useParams<{ showId: string }>();
  const [gridData, setGridData] = useState<any[]>([]);
  const [filterGroup, setFilterGroup] = useState('all');
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState<any>(null);

  useEffect(() => {
    if (showId) {
      loadGridData();
    }
  }, [showId]);

  const loadGridData = async () => {
    try {
      const [showData, gridDataResponse] = await Promise.all([
        showService.getShowById(showId!),
        awardService.getAwardGridData(showId!),
      ]);

      setShow(showData);
      setGridData(gridDataResponse);
    } catch (err) {
      console.error('Error loading grid data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAwardChange = async (rowIdx: number, awardType: 'BOB' | 'RBOB' | 'CC' | 'RCC', value: any) => {
    const updatedData = [...gridData];
    const row = updatedData[rowIdx];

    if (row.type === 'breed' && value) {
      // Update the award in the row data
      if (!row.awards) row.awards = {};
      row.awards[awardType] = value;

      // Save to backend
      try {
        await awardService.createAward(showId!, {
          registrationId: value.registrationId || value.id,
          awardType: awardType,
          judgeName: '',
          ringNumber: null,
          notes: '',
        });

        setGridData(updatedData);
      } catch (err) {
        console.error('Error saving award:', err);
        alert('Error saving award');
      }
    } else if (row.type === 'breed' && !value) {
      // Clear award
      if (row.awards) {
        row.awards[awardType] = null;
        setGridData(updatedData);
        
        // Delete award from backend if it exists
        if (value && value.awardId) {
          try {
            await awardService.deleteAward(value.awardId);
          } catch (err) {
            console.error('Error deleting award:', err);
          }
        }
      }
    }
  };

  const handleSaveAll = async () => {
    // All awards are saved automatically when changed
    alert('All awards saved!');
  };

  const filteredData = filterGroup === 'all' 
    ? gridData 
    : gridData.filter(row => {
        if (row.type === 'group') return row.groupNumber == filterGroup;
        if (row.type === 'breed') return row.groupNumber == filterGroup;
        return true;
      });

  const judgedCount = gridData.filter(row => 
    row.type === 'breed' && row.awards && 
    (row.awards.BOB || row.awards.RBOB || row.awards.CC || row.awards.RCC)
  ).length;
  
  const totalBreeds = gridData.filter(row => row.type === 'breed').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b px-4 py-4">
        <Link to={`/show/${showId}`} className="text-blue-600 hover:text-blue-700">
          ← Back to Show
        </Link>
        <h1 className="text-xl font-bold mt-2">{show?.showName || 'Award Judging'}</h1>
      </nav>

      <div className="px-4 py-4">
        <div className="bg-white rounded-lg shadow-sm border mb-4 p-4">
          <div className="flex gap-3 items-center flex-wrap">
            <button
              onClick={handleSaveAll}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              💾 Save All
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
              🖨️ Print Certificates
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
              📤 Export Results
            </button>

            <div className="ml-auto">
              <select
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
                className="px-4 py-2 border rounded-lg"
              >
                <option value="all">All Groups</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(g => (
                  <option key={g} value={g}>Group {g}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${totalBreeds > 0 ? (judgedCount / totalBreeds) * 100 : 0}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {judgedCount}/{totalBreeds} breeds judged ({totalBreeds > 0 ? Math.round((judgedCount / totalBreeds) * 100) : 0}%)
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-900 text-white">
                <th className="px-4 py-3 text-left font-semibold border-r border-blue-800 min-w-[200px]">
                  GROUP & BREED
                </th>
                <th className="px-4 py-3 text-center font-semibold border-r border-blue-800 min-w-[220px]">
                  BOB<br/><span className="text-xs font-normal">(Best of Breed)</span>
                </th>
                <th className="px-4 py-3 text-center font-semibold border-r border-blue-800 min-w-[220px]">
                  RBOB<br/><span className="text-xs font-normal">(Reserve BOB)</span>
                </th>
                <th className="px-4 py-3 text-center font-semibold border-r border-blue-800 min-w-[220px]">
                  CC<br/><span className="text-xs font-normal">(Challenge Cert.)</span>
                </th>
                <th className="px-4 py-3 text-center font-semibold min-w-[220px]">
                  RCC<br/><span className="text-xs font-normal">(Reserve CC)</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row, idx) => {
                if (row.type === 'group') {
                  return (
                    <tr key={`group-${idx}`} className="bg-gradient-to-r from-blue-700 to-blue-600">
                      <td colSpan={5} className="px-4 py-3 text-white font-bold text-lg">
                        GROUP {row.groupNumber} - {row.groupName.toUpperCase()}
                      </td>
                    </tr>
                  );
                } else if (row.type === 'separator') {
                  return (
                    <tr key={`sep-${idx}`} className="h-4 bg-gray-100">
                      <td colSpan={5}></td>
                    </tr>
                  );
                } else if (row.type === 'breed') {
                  return (
                    <tr key={`breed-${idx}`} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 bg-gray-50 font-semibold border-r">
                        <div>{row.breedName}</div>
                        <div className="text-xs text-gray-600 mt-1">
                          {row.entryCount} entries
                        </div>
                      </td>
                      <td className="px-4 py-3 border-r">
                        <AwardCell
                          breedName={row.breedName}
                          showId={showId!}
                          awardType="BOB"
                          value={row.awards?.BOB || null}
                          onChange={(val) => handleAwardChange(idx, 'BOB', val)}
                        />
                      </td>
                      <td className="px-4 py-3 border-r">
                        <AwardCell
                          breedName={row.breedName}
                          showId={showId!}
                          awardType="RBOB"
                          value={row.awards?.RBOB || null}
                          onChange={(val) => handleAwardChange(idx, 'RBOB', val)}
                        />
                      </td>
                      <td className="px-4 py-3 border-r">
                        <AwardCell
                          breedName={row.breedName}
                          showId={showId!}
                          awardType="CC"
                          value={row.awards?.CC || null}
                          onChange={(val) => handleAwardChange(idx, 'CC', val)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <AwardCell
                          breedName={row.breedName}
                          showId={showId!}
                          awardType="RCC"
                          value={row.awards?.RCC || null}
                          onChange={(val) => handleAwardChange(idx, 'RCC', val)}
                        />
                      </td>
                    </tr>
                  );
                }
                return null;
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { registrationService } from '../services/registrationService';
import { showService } from '../services/showService';
import { breedService } from '../services/breedService';
import { calculateAgeInMonths, determineAgeClass } from '../utils/calculations';

export default function DogListPage() {
  const { showId } = useParams<{ showId: string }>();
  const [rowData, setRowData] = useState<any[]>([]);
  const [breeds, setBreeds] = useState<any[]>([]);
  const [show, setShow] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const gridRef = useRef<AgGridReact>(null);

  useEffect(() => {
    if (showId) {
      loadData();
    }
  }, [showId]);

  const loadData = async () => {
    try {
      const [showsData, breedsData, registrationsData] = await Promise.all([
        showService.getShowById(showId!),
        breedService.getAllBreeds(),
        registrationService.getRegistrationsByShow(showId!),
      ]);

      setShow(showsData);
      setBreeds(breedsData);

      // Transform registrations to grid format
      const transformedData = registrationsData.map((reg: any, index: number) => ({
        id: reg.id,
        rowNum: index + 1,
        exhibitNumber: reg.exhibitNumber,
        dogName: reg.dog?.dogName || '',
        breed: reg.breed?.name || reg.dog?.breedName || '',
        ownerName: reg.dog?.ownerName || '',
        dateOfBirth: reg.dog?.dateOfBirth ? new Date(reg.dog.dateOfBirth) : null,
        ageInMonths: reg.ageInMonths || 0,
        breedGroup: reg.breedGroup || 0,
        ageClass: reg.ageClass || '',
        ownerPhone: reg.dog?.ownerPhone || '',
        ownerEmail: reg.dog?.ownerEmail || '',
        ownerAddress: reg.dog?.ownerAddress || '',
        gender: reg.dog?.gender || '',
        color: reg.dog?.color || '',
      }));

      setRowData(transformedData);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const columnDefs = useMemo(() => [
    {
      field: 'rowNum',
      headerName: 'No.',
      width: 70,
      editable: false,
      pinned: 'left',
      cellStyle: { fontWeight: 'bold' },
      cellRenderer: (params: any) => params.node.rowIndex + 1,
    },
    {
      field: 'exhibitNumber',
      headerName: 'Exhibit Number',
      width: 140,
      editable: false,
      pinned: 'left',
      cellStyle: { backgroundColor: '#f3f4f6', fontFamily: 'monospace' },
    },
    {
      field: 'dogName',
      headerName: 'Dog Name',
      width: 180,
      editable: true,
    },
    {
      field: 'breed',
      headerName: 'Breed',
      width: 180,
      editable: true,
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: {
        values: breeds.map((b: any) => b.name),
      },
      onCellValueChanged: (params: any) => {
        // Auto-fill group when breed changes
        const selectedBreed = breeds.find((b: any) => b.name === params.newValue);
        if (selectedBreed) {
          params.node.setDataValue('breedGroup', selectedBreed.groupNumber);
        }
      },
    },
    {
      field: 'ownerName',
      headerName: 'Owner Name',
      width: 180,
      editable: true,
    },
    {
      field: 'dateOfBirth',
      headerName: 'DOB',
      width: 130,
      editable: true,
      cellEditor: 'agDateCellEditor',
      cellEditorParams: {
        format: 'yyyy-MM-dd',
      },
      valueFormatter: (params: any) => {
        if (!params.value) return '';
        return new Date(params.value).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
      },
      onCellValueChanged: (params: any) => {
        // Auto-calculate age and class
        if (params.newValue && show?.showDate) {
          const dob = new Date(params.newValue);
          const showDate = new Date(show.showDate);
          const ageInMonths = calculateAgeInMonths(dob, showDate);
          const ageClass = determineAgeClass(ageInMonths);

          params.node.setDataValue('ageInMonths', ageInMonths);
          params.node.setDataValue('ageClass', ageClass);
        }
      },
    },
    {
      field: 'ageInMonths',
      headerName: 'Age (mo)',
      width: 100,
      editable: false,
      cellStyle: { backgroundColor: '#eff6ff', fontStyle: 'italic', color: '#1e40af' },
    },
    {
      field: 'breedGroup',
      headerName: 'Group',
      width: 80,
      editable: true,
      cellStyle: { backgroundColor: '#eff6ff', fontStyle: 'italic', color: '#1e40af' },
    },
    {
      field: 'ageClass',
      headerName: 'Class',
      width: 80,
      editable: true,
      cellStyle: { backgroundColor: '#eff6ff', fontStyle: 'italic', color: '#1e40af' },
    },
    {
      field: 'ownerPhone',
      headerName: 'Phone',
      width: 140,
      editable: true,
    },
    {
      field: 'ownerEmail',
      headerName: 'Email',
      width: 200,
      editable: true,
    },
    {
      field: 'ownerAddress',
      headerName: 'Address',
      width: 250,
      editable: true,
    },
    {
      field: 'gender',
      headerName: 'Gender',
      width: 100,
      editable: true,
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: {
        values: ['MALE', 'FEMALE'],
      },
    },
    {
      field: 'color',
      headerName: 'Color',
      width: 120,
      editable: true,
    },
  ], [breeds, show]);

  const defaultColDef = useMemo(() => ({
    sortable: true,
    filter: true,
    resizable: true,
  }), []);

  const onCellValueChanged = useCallback(async (params: any) => {
    // Auto-save to backend after edit
    try {
      await registrationService.updateRegistration(params.data.id, params.data);
    } catch (err) {
      console.error('Error updating registration:', err);
    }
  }, []);

  const handleAddDog = () => {
    const newRow = {
      id: `new-${Date.now()}`,
      rowNum: rowData.length + 1,
      exhibitNumber: '',
      dogName: '',
      breed: '',
      ownerName: '',
      dateOfBirth: null,
      ageInMonths: 0,
      breedGroup: 0,
      ageClass: '',
      ownerPhone: '',
      ownerEmail: '',
      ownerAddress: '',
      gender: 'MALE',
      color: '',
    };
    setRowData([...rowData, newRow]);
  };

  const handleSave = async () => {
    try {
      // Save all changes
      for (const row of rowData) {
        if (row.id && row.id.startsWith('new-')) {
          // Create new registration
          await registrationService.createRegistration(showId!, row);
        } else if (row.id) {
          // Update existing registration
          await registrationService.updateRegistration(row.id, row);
        }
      }
      alert('Saved successfully!');
      loadData();
    } catch (err) {
      console.error('Error saving:', err);
      alert('Error saving data');
    }
  };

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
        <div className="flex justify-between items-center">
          <div>
            <Link to={`/show/${showId}`} className="text-blue-600 hover:text-blue-700 mb-2 inline-block">
              ← Back to Show
            </Link>
            <h1 className="text-xl font-bold">{show?.showName || 'Dog Entries'}</h1>
          </div>
        </div>
      </nav>

      <div className="px-4 py-4">
        <div className="bg-white rounded-lg shadow-sm border mb-4 p-4">
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleAddDog}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              + Add Dog
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
              📥 Import Excel
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
              📤 Export
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
              🖨️ Print
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              💾 Save
            </button>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            Showing {rowData.length} entries • Auto-save: ON
          </div>
        </div>

        <div className="ag-theme-alpine" style={{ height: 'calc(100vh - 250px)', width: '100%' }}>
          <AgGridReact
            ref={gridRef}
            rowData={rowData}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            onCellValueChanged={onCellValueChanged}
            enableRangeSelection={true}
            enableFillHandle={true}
            undoRedoCellEditing={true}
            undoRedoCellEditingLimit={20}
            stopEditingWhenCellsLoseFocus={true}
            singleClickEdit={false}
            rowHeight={50}
            headerHeight={48}
            animateRows={true}
            suppressRowClickSelection={true}
            getRowId={(params) => params.data.id || params.node.id}
          />
        </div>
      </div>
    </div>
  );
}


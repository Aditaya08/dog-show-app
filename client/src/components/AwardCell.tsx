import { useState, useEffect, useRef } from 'react';
import { registrationService } from '../services/registrationService';

interface AwardCellProps {
  breedName: string;
  showId: string;
  awardType: 'BOB' | 'RBOB' | 'CC' | 'RCC';
  value: any;
  onChange: (value: any) => void;
}

export default function AwardCell({ breedName, showId, awardType, value, onChange }: AwardCellProps) {
  const [state, setState] = useState<'empty' | 'editing' | 'filled' | 'error' | 'loading'>('empty');
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [dogData, setDogData] = useState<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (value) {
      setState('filled');
      setDogData(value);
      setInputValue(value.exhibitNumber || '');
    } else {
      setState('empty');
      setDogData(null);
      setInputValue('');
    }
  }, [value]);

  const handleInputChange = async (val: string) => {
    setInputValue(val);

    // CRITICAL: Search by just the number part, not full "EXH-001"
    // If user types "01", search for exhibit numbers containing "01"
    if (val.length >= 1) {
      try {
        const data = await registrationService.searchRegistrations(showId, breedName, val);
        setSuggestions(data || []);
      } catch (err) {
        console.error('Search error:', err);
        setSuggestions([]);
      }
    } else {
      setSuggestions([]);
    }
  };

  const handleSelect = async (exhibitNumber: string) => {
    setState('loading');
    setInputValue(exhibitNumber);

    try {
      const data = await registrationService.validateExhibitNumber(showId, breedName, exhibitNumber);
      
      if (data) {
        setDogData(data);
        setState('filled');
        onChange(data);
        setSuggestions([]);
      } else {
        setState('error');
        setDogData({ error: 'Exhibit number not found' });
      }
    } catch (err: any) {
      setState('error');
      setDogData({ error: err.response?.data?.message || 'Connection error' });
    }
  };

  const handleClear = () => {
    setState('empty');
    setInputValue('');
    setDogData(null);
    onChange(null);
  };

  // Empty state
  if (state === 'empty') {
    return (
      <div
        onClick={() => {
          setState('editing');
          setTimeout(() => inputRef.current?.focus(), 0);
        }}
        className="min-h-[120px] border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all"
      >
        <div className="text-center text-gray-400">
          <div className="text-sm">Enter Exhibit No.</div>
          <div className="text-xs mt-1">Click to enter</div>
        </div>
      </div>
    );
  }

  // Editing state
  if (state === 'editing') {
    return (
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => handleInputChange(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && inputValue) {
              handleSelect(inputValue);
            }
            if (e.key === 'Escape') {
              setState('empty');
              setInputValue('');
            }
          }}
          onBlur={() => {
            // Keep editing state if user clicked on suggestion
            setTimeout(() => {
              if (!suggestions.length || suggestions.length === 0) {
                if (inputValue && inputValue !== dogData?.exhibitNumber) {
                  handleSelect(inputValue);
                }
              }
            }, 200);
          }}
          placeholder="Type number..."
          className="w-full px-3 py-2 border-2 border-blue-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
          autoFocus
        />

        {suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto z-50">
            {suggestions.map((item, idx) => (
              <div
                key={idx}
                onClick={() => handleSelect(item.exhibitNumber)}
                className="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b last:border-b-0"
              >
                <div className="font-semibold text-sm">{item.exhibitNumber}</div>
                <div className="text-xs text-gray-600">{item.dogName}</div>
                <div className="text-xs text-gray-500">{item.ownerName}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Loading state
  if (state === 'loading') {
    return (
      <div className="min-h-[120px] border-2 border-blue-300 rounded-lg flex items-center justify-center bg-blue-50">
        <div className="text-center">
          <div className="animate-spin text-2xl mb-2">⏳</div>
          <div className="text-sm text-gray-600">Verifying...</div>
        </div>
      </div>
    );
  }

  // Error state
  if (state === 'error') {
    return (
      <div className="min-h-[120px] border-2 border-red-300 rounded-lg p-3 bg-red-50">
        <div className="flex justify-between items-start mb-2">
          <div className="font-semibold text-red-700">{inputValue}</div>
          <div className="text-red-600 text-xl">❌</div>
        </div>
        <div className="text-sm text-red-600 mb-3">
          ⚠️ {dogData?.error || 'Not found'}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setState('editing');
              setTimeout(() => inputRef.current?.focus(), 0);
            }}
            className="px-3 py-1 bg-white border border-red-300 rounded text-sm hover:bg-red-50"
          >
            Try Again
          </button>
          <button
            onClick={handleClear}
            className="px-3 py-1 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
          >
            Clear
          </button>
        </div>
      </div>
    );
  }

  // Filled state
  if (state === 'filled' && dogData) {
    return (
      <div className="min-h-[120px] border-2 border-green-400 rounded-lg p-3 bg-green-50">
        <div className="flex justify-between items-start mb-2">
          <div className="font-bold text-gray-900 font-mono">{dogData.exhibitNumber}</div>
          <div className="text-green-600 text-xl">✓</div>
        </div>

        <div className="space-y-1 mb-3">
          <div className="text-sm font-semibold text-gray-900">🐕 {dogData.dogName}</div>
          <div className="text-xs text-gray-600">📋 {dogData.breedName || breedName}</div>
          <div className="text-xs text-gray-600">👤 {dogData.ownerName}</div>
          <div className="text-xs text-gray-600">🏅 Class {dogData.ageClass}</div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setState('editing');
              setInputValue(dogData.exhibitNumber);
            }}
            className="px-2 py-1 bg-white border border-gray-300 rounded text-xs hover:bg-gray-50"
          >
            ✏️ Edit
          </button>
          <button
            onClick={handleClear}
            className="px-2 py-1 bg-white border border-gray-300 rounded text-xs hover:bg-red-50 hover:border-red-300"
          >
            🗑️ Clear
          </button>
        </div>
      </div>
    );
  }

  return null;
}


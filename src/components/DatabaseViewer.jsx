import React, { useState, useEffect } from 'react';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';

const DatabaseViewer = ({ openSection, toggleSection }) => {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTables = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/database');
        const data = await response.json();
        if (data.success) {
          setTables(data.data);
        } else {
          setError(data.message || 'Failed to fetch table names.');
        }
      } catch (err) {
        setError(`Error fetching table names: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    if (openSection === 'Database Viewer') {
      fetchTables();
    }
  }, [openSection]);

  useEffect(() => {
    const fetchTableData = async () => {
      if (!selectedTable) return;
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`/api/database?table=${selectedTable}`);
        const data = await response.json();
        if (data.success) {
          setTableData(data.data);
        } else {
          setError(data.message || `Failed to fetch data for ${selectedTable}.`);
        }
      } catch (err) {
        setError(`Error fetching data for ${selectedTable}: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchTableData();
  }, [selectedTable]);

  return (
    <div className="bg-white rounded-lg shadow mb-6">
      <button className="w-full text-left p-4 font-bold text-lg flex justify-between items-center" onClick={() => toggleSection('Database Viewer')}>
        <span>Database Viewer</span>
        {openSection === 'Database Viewer' ? <FaChevronUp /> : <FaChevronDown />}
      </button>
      {openSection === 'Database Viewer' && (
        <div className="p-4 border-t">
          {loading && <p>Loading...</p>}
          {error && <p className="text-red-500">{error}</p>}

          <div className="mb-4">
            <label htmlFor="table-select" className="block text-sm font-medium text-gray-700">Select Table:</label>
            <select
              id="table-select"
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              value={selectedTable}
              onChange={(e) => setSelectedTable(e.target.value)}
            >
              <option value="">-- Select a table --</option>
              {tables.map((table) => (
                <option key={table} value={table}>{table}</option>
              ))}
            </select>
          </div>

          {selectedTable && tableData.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {Object.keys(tableData[0]).map((key) => (
                      <th key={key} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tableData.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {Object.values(row).map((value, colIndex) => (
                        <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {JSON.stringify(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {selectedTable && tableData.length === 0 && !loading && !error && (
            <p>No data found for {selectedTable}.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default DatabaseViewer; 
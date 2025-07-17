import React, { useState, useEffect, useMemo } from "react";
import { FaPlus, FaTimes, FaEdit, FaSave, FaTrash, FaChevronDown, FaChevronUp } from "react-icons/fa";

const DataList = ({
  items, setItems, title, apiType, priceFields = [], error, 
  handleAddItem, handleUpdateItem, handleDeleteItem, openSection, toggleSection,
  sectionId, loading, vehicleSizes = [], fields = [], deletingItemId, addingItemType,
  refreshKey, fetchItems
}) => {
  const [newItem, setNewItem] = useState({});
  const [editItem, setEditItem] = useState(null);

  useEffect(() => {
    // Ensure newItem is reset if the active section changes or a new item is added/updated
    setNewItem({});
    setEditItem(null);
  }, [openSection, items]); 

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setNewItem(prev => {
      const updatedNewItem = { ...prev };
      // Handle nested price_for_size fields for wash_types/valet_services
      if (name.startsWith('price_for_size_')) {
        updatedNewItem[name] = value;
      } else {
        updatedNewItem[name] = value;
      }
      return updatedNewItem;
    });
  };

  const handleEditFieldChange = (e) => {
    const { name, value } = e.target;
    setEditItem(prev => {
      const updatedEditItem = { ...prev };
      if (name.startsWith('price_for_size_')) {
        if (!updatedEditItem.prices_by_size) {
          updatedEditItem.prices_by_size = {};
        }
        updatedEditItem.prices_by_size[name] = value;
      } else {
        updatedEditItem[name] = value;
      }
      return updatedEditItem;
    });
  };

  const onAddItem = () => {
    if (!newItem.name) {
      alert('Name is required.');
      return;
    }
    // If priceFields exist, ensure they are part of newItem for validation/submission
    if (priceFields.length > 0) {
      for (const field of priceFields) {
        if (field.required && (!newItem[field.name] || isNaN(parseFloat(newItem[field.name])))) {
          alert(`${field.placeholder} is required and must be a valid number.`);
          return;
        }
      }
    }
    handleAddItem(apiType, newItem);
    setNewItem({}); // Clear form after adding
  };

  const onUpdateItem = (item) => {
    if (!editItem.name) {
      alert('Name is required for update.');
      return;
    }
    // If priceFields exist, ensure they are part of editItem for validation/submission
    if (priceFields.length > 0) {
      for (const field of priceFields) {
        // Check if the price field exists in prices_by_size or directly on editItem
        const priceValue = editItem.prices_by_size ? editItem.prices_by_size[field.name] : editItem[field.name];
        if (field.required && (!priceValue || isNaN(parseFloat(priceValue)))) {
          alert(`${field.placeholder} is required and must be a valid number.`);
          return;
        }
      }
    }
    handleUpdateItem(apiType, editItem.id, editItem);
    setEditItem(null);
  };

  const renderField = (field, currentItem, isEditing = false) => {
    const value = isEditing ? currentItem[field.name] : (newItem[field.name] || '');
    const onChange = isEditing ? handleEditFieldChange : handleFieldChange;

    if (field.type === 'textarea') {
      return (
        <textarea
          name={field.id}
          placeholder={field.placeholder}
          value={value}
          onChange={onChange}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          rows="3"
        />
      );
    } else if (field.type === 'number') {
      return (
        <input
          type="number"
          name={field.id}
          placeholder={field.placeholder}
          value={value}
          onChange={onChange}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          step="0.01"
        />
      );
    } else {
      return (
        <input
          type="text"
          name={field.id}
          placeholder={field.placeholder}
          value={value}
          onChange={onChange}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
      );
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-4">
      <button
        onClick={() => toggleSection(sectionId)}
        className="w-full text-left text-xl font-semibold text-white py-2 flex justify-between items-center"
      >
        <div className="flex items-center">
          {title}
        </div>
        <span>{openSection === sectionId ? '▲' : '▼'}</span>
      </button>
      {openSection === sectionId && (
        <div className="mt-4">
          {loading && <p className="text-blue-400">Loading {title.toLowerCase()}...</p>}
          {error && <p className="text-red-400">Error: {error}</p>}

          {/* Add New Item Form */}
          <div className="bg-gray-700 p-4 rounded-lg mb-4">
            <h3 className="text-lg font-semibold text-white mb-3">Add New {title.slice(0, -1)}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fields.map(field => (
                <div key={field.id} className="mb-2">
                  <label htmlFor={field.id} className="block text-gray-300 text-sm font-bold mb-1">{field.placeholder}</label>
                  {renderField(field, newItem)}
                </div>
              ))}
              {/* Render price fields for any DataList with priceFields defined */}
              {priceFields.map(field => (
                <div key={field.name} className="mb-2">
                  <label htmlFor={field.name} className="block text-gray-300 text-sm font-bold mb-1">{field.placeholder}</label>
                  <input
                    type="number"
                    name={field.name}
                    placeholder={field.placeholder}
                    value={newItem[field.name] || ''}
                    onChange={handleFieldChange}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    step="0.01"
                  />
                </div>
              ))}
              {(apiType === 'washTypes' || apiType === 'valetServices') && vehicleSizes.map(size => (
                <div key={`price_for_size_${size.id}`} className="mb-2">
                  <label htmlFor={`price_for_size_${size.id}`} className="block text-gray-300 text-sm font-bold mb-1">
                    {size.name} Price
                  </label>
                  <input
                    type="number"
                    name={`price_for_size_${size.id}`}
                    placeholder={`${size.name} Price`}
                    value={newItem[`price_for_size_${size.id}`] || ''}
                    onChange={handleFieldChange}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    step="0.01"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={onAddItem}
              className="mt-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center"
              disabled={addingItemType === apiType}
            >
              <FaPlus className="mr-2" />
              {addingItemType === apiType && <svg className="animate-spin h-4 w-4 mr-1 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" /></svg>}
              Add {title.slice(0, -1)}
            </button>
          </div>

          {/* Item List */}
          <div className="space-y-3">
            {items.length === 0 && !loading && <p className="text-gray-400">No {title.toLowerCase()} found.</p>}
            {items.map(item => (
              <div key={item.id} className="bg-gray-700 p-4 rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center">
                {editItem && editItem.id === item.id ? (
                  <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                    {fields.map(field => (
                      <div key={field.id} className="mb-2 md:mb-0">
                        <label htmlFor={`${field.id}-${item.id}`} className="block text-gray-300 text-sm font-bold mb-1">{field.placeholder}</label>
                        {renderField(field, editItem, true)}
                      </div>
                    ))}
                    {/* Render price fields for any DataList with priceFields defined (edit mode) */}
                    {priceFields.map(field => (
                      <div key={field.name} className="mb-2 md:mb-0">
                        <label htmlFor={`${field.name}-${item.id}`} className="block text-gray-300 text-sm font-bold mb-1">{field.placeholder}</label>
                        <input
                          type="number"
                          name={field.name}
                          placeholder={field.placeholder}
                          value={editItem[field.name] || ''}
                          onChange={handleEditFieldChange}
                          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                          step="0.01"
                        />
                      </div>
                    ))}
                    {(apiType === 'washTypes' || apiType === 'valetServices') && vehicleSizes.map(size => (
                      <div key={`edit_price_for_size_${size.id}_${item.id}`} className="mb-2 md:mb-0">
                        <label htmlFor={`edit_price_for_size_${size.id}_${item.id}`} className="block text-gray-300 text-sm font-bold mb-1">
                          {size.name} Price
                        </label>
                        <input
                          type="number"
                          name={`price_for_size_${size.id}`}
                          placeholder={`${size.name} Price`}
                          value={editItem.prices_by_size?.[`price_for_size_${size.id}`] || ''}
                          onChange={handleEditFieldChange}
                          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                          step="0.01"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-grow">
                    <h3 className="text-lg font-semibold text-white">{item.name}</h3>
                    <p className="text-gray-300">ID: {item.id}</p>
                    {item.description && <p className="text-gray-300">Description: {item.description}</p>}
                    {item.price !== undefined && <p className="text-gray-300">Price: R{item.price}</p>}
                    {item.stock !== undefined && <p className="text-gray-300">Stock: {item.stock}</p>}
                    {item.display_order !== undefined && <p className="text-gray-300">Display Order: {item.display_order}</p>}
                    {item.prices_by_size && Object.keys(item.prices_by_size).length > 0 && (
                      <div className="mt-2">
                        <p className="text-gray-300 font-semibold">Prices by Vehicle Size:</p>
                        <ul>
                          {Object.entries(item.prices_by_size).map(([key, value]) => {
                            const sizeId = key.replace('price_for_size_', '');
                            const vehicleSize = vehicleSizes.find(size => String(size.id) === sizeId);
                            return (
                              <li key={key} className="text-gray-300">{vehicleSize ? vehicleSize.name : `Size ${sizeId}`}: R{value}</li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
                <div className="flex-shrink-0 flex items-center space-x-2 mt-3 md:mt-0">
                  {editItem && editItem.id === item.id ? (
                    <button
                      onClick={() => onUpdateItem(item)}
                      className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-3 rounded focus:outline-none focus:shadow-outline flex items-center"
                    >
                      <FaSave className="mr-1" /> Save
                    </button>
                  ) : (
                    <button
                      onClick={() => setEditItem({ ...item })}
                      className="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-2 px-3 rounded focus:outline-none focus:shadow-outline flex items-center"
                    >
                      <FaEdit className="mr-1" /> Edit
                    </button>
                  )}
                  <button
                    onClick={() => {
                      handleDeleteItem(apiType, item.id);
                    }}
                    className={`bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-3 rounded focus:outline-none focus:shadow-outline flex items-center ${deletingItemId === item.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={deletingItemId === item.id}
                  >
                    <FaTrash className="mr-1" />
                    {deletingItemId === item.id && <svg className="animate-spin h-4 w-4 mr-1 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" /></svg>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DataList;
// SFP Component - Multi-row selection with inline editing
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';

const hasData = (value) => {
  return value && typeof value === 'object' && value.actual !== undefined;
};

const getStatusClass = (status) => {
  if (!status) return '';
  switch (status.toUpperCase()) {
    case 'OK':
      return 'sfp-status-ok';
    case 'WARN':
    case 'WARNING':
      return 'sfp-status-warn';
    case 'ERROR':
      return 'sfp-status-error';
    default:
      return '';
  }
};

function SFP({ user }) {
  const [sfpData, setSfpData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRows, setSelectedRows] = useState(new Set()); // Set of "portName-paramKey"
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [localEdits, setLocalEdits] = useState({}); // Store edits: { "port-paramKey": { mode, warn-low, warn-high, actual } }
  const [originalValues, setOriginalValues] = useState({}); // Store original values: { "port-paramKey": { warn-low, warn-high } }
  const isAdmin = user?.role === 'admin' || user?.['admin-privilege'] === true;

  // Helper to check if a value has been modified
  const isValueModified = (portName, paramKey, field) => {
    const rowKey = `${portName}-${paramKey}`;
    if (!originalValues[rowKey]) return false;
    const edited = localEdits[rowKey]?.[field];
    const original = originalValues[rowKey][field];
    return edited !== undefined && edited !== original;
  };

  // Check if actual value is out of range (warn-low to warn-high)
  const isOutOfRange = (actual, warnLow, warnHigh) => {
    const actualNum = parseFloat(actual);
    const lowNum = parseFloat(warnLow);
    const highNum = parseFloat(warnHigh);
    
    if (isNaN(actualNum) || isNaN(lowNum) || isNaN(highNum)) {
      return false;
    }
    
    return actualNum < lowNum || actualNum > highNum;
  };

  // Helper function to build API payload for set-warn-src
  const buildWarnSrcPayload = (portName) => {
    const port = sfpData.find(p => p.port === portName);
    if (!port) return null;

    const payload = { port: portName };
    
    // Build parameter string for each type: "off" | "sfp" | "min max"
    const buildParamValue = (paramData) => {
      if (!paramData || !paramData.mode) return 'off';
      if (paramData.mode === 'off' || paramData.mode === 'sfp') {
        return paramData.mode;
      }
      // For manual mode, return "warn-low warn-high"
      return `${paramData['warn-low']} ${paramData['warn-high']}`;
    };

    if (port['SFP_TEMP (C)']) {
      payload.temp = buildParamValue(port['SFP_TEMP (C)']);
    }
    if (port['SFP_POW_RX (dBm)']) {
      payload.pin = buildParamValue(port['SFP_POW_RX (dBm)']);
    }
    if (port['SFP_POW_TX (dBm)']) {
      payload.pout = buildParamValue(port['SFP_POW_TX (dBm)']);
    }
    if (port['SFP_BIAS (mA)']) {
      payload.ib = buildParamValue(port['SFP_BIAS (mA)']);
    }
    if (port['SFP_VCC (mV)']) {
      payload.vcc = buildParamValue(port['SFP_VCC (mV)']);
    }

    return payload;
  };

  // Load SFP data with preservation of local edits
  const loadSfpData = async () => {
    try {
      const response = await api.getSfpStat();
      const ports = response?.sfp || [];
      
      // Merge local edits back into fresh data for selected rows
      const updatedPorts = ports.map(port => {
        const updatedPort = { ...port };
        
        const paramKeys = ['SFP_TEMP (C)', 'SFP_POW_RX (dBm)', 'SFP_POW_TX (dBm)', 'SFP_BIAS (mA)', 'SFP_VCC (mV)'];
        
        paramKeys.forEach(paramKey => {
          const rowKey = `${port.port}-${paramKey}`;
          if (selectedRows.has(rowKey) && localEdits[rowKey]) {
            updatedPort[paramKey] = {
              ...updatedPort[paramKey],
              ...localEdits[rowKey]
            };
          }
        });
        
        return updatedPort;
      });

      setSfpData(updatedPorts);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch SFP data:', err);
      setError('Не удалось загрузить данные SFP');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSfpData();
    const interval = setInterval(loadSfpData, 5000);
    return () => clearInterval(interval);
  }, [selectedRows, localEdits]); // Re-run when selection or edits change

  // Handle row selection
  const handleRowClick = (portName, paramKey) => {
    if (!isAdmin) return;
    
    const rowKey = `${portName}-${paramKey}`;
    const newSelection = new Set(selectedRows);
    
    if (newSelection.has(rowKey)) {
      // Prevent deselection if row has unsaved edits
      const hasEdits = localEdits[rowKey] && (
        localEdits[rowKey]['warn-low'] !== undefined ||
        localEdits[rowKey]['warn-high'] !== undefined ||
        localEdits[rowKey]['mode'] !== undefined
      );
      
      if (hasEdits) {
        // Don't deselect - keep the row selected to prevent accidental data loss
        return;
      }
      
      newSelection.delete(rowKey);
    } else {
      newSelection.add(rowKey);
      
      // Store original values when row is selected for the first time
      if (!originalValues[rowKey]) {
        const port = sfpData.find(p => p.port === portName);
        if (port && port[paramKey]) {
          setOriginalValues(prev => ({
            ...prev,
            [rowKey]: {
              'warn-low': port[paramKey]['warn-low'],
              'warn-high': port[paramKey]['warn-high']
            }
          }));
        }
      }
    }
    
    setSelectedRows(newSelection);
  };

  // Handle cell click for editing warn-low/warn-high
  const handleCellClick = (portName, paramKey, field, currentValue, e) => {
    if (!isAdmin) return;
    
    const rowKey = `${portName}-${paramKey}`;
    if (!selectedRows.has(rowKey)) return;
    
    e.stopPropagation();
    setEditingCell(`${rowKey}-${field}`);
    setEditValue(currentValue || '');
  };

  // Handle mode change
  const handleModeChange = (portName, paramKey, newMode, e) => {
    if (!isAdmin) return;
    
    const rowKey = `${portName}-${paramKey}`;
    if (!selectedRows.has(rowKey)) return;
    
    e.stopPropagation();
    
    setLocalEdits(prev => ({
      ...prev,
      [rowKey]: {
        ...(prev[rowKey] || {}),
        mode: newMode
      }
    }));

    // Update sfpData immediately for UI feedback
    setSfpData(prevData => 
      prevData.map(port => {
        if (port.port === portName) {
          return {
            ...port,
            [paramKey]: {
              ...port[paramKey],
              mode: newMode
            }
          };
        }
        return port;
      })
    );
  };

  // Handle cell blur (save edited value)
  const handleCellBlur = (portName, paramKey, field) => {
    if (editingCell !== `${portName}-${paramKey}-${field}`) return;
    
    const rowKey = `${portName}-${paramKey}`;
    const numValue = parseFloat(editValue);
    
    if (!isNaN(numValue)) {
      setLocalEdits(prev => ({
        ...prev,
        [rowKey]: {
          ...(prev[rowKey] || {}),
          [field]: numValue
        }
      }));

      // Update sfpData immediately for UI feedback
      setSfpData(prevData => 
        prevData.map(port => {
          if (port.port === portName) {
            return {
              ...port,
              [paramKey]: {
                ...port[paramKey],
                [field]: numValue
              }
            };
          }
          return port;
        })
      );
    }
    
    setEditingCell(null);
    setEditValue('');
  };

  // Handle Enter key in edit input
  const handleCellKeyDown = (e, portName, paramKey, field) => {
    if (e.key === 'Enter') {
      handleCellBlur(portName, paramKey, field);
    }
  };

  if (isLoading) {
    return (
      <div className="parameters-sfp-section">
        <h2>Параметры SFP</h2>
        <p className="section-loading">Загрузка данных SFP...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="parameters-sfp-section">
        <h2>Параметры SFP</h2>
        <p className="section-error">{error}</p>
      </div>
    );
  }

  if (!sfpData || sfpData.length === 0) {
    return (
      <div className="parameters-sfp-section">
        <h2>Параметры SFP</h2>
        <p className="section-empty">Нет данных о SFP портах</p>
      </div>
    );
  }

  // Group ports by switch
  const portsBySwitch = sfpData.reduce((acc, port) => {
    const switchNum = port.switch !== undefined ? port.switch : 1;
    if (!acc[switchNum]) acc[switchNum] = [];
    acc[switchNum].push(port);
    return acc;
  }, {});

  return (
    <div className="parameters-sfp-section">
      <div className="sfp-section-header">
        <h2>Параметры SFP</h2>
      </div>

      {Object.entries(portsBySwitch).map(([switchNum, ports]) => (
        <div key={switchNum} className="sfp-switch-section">
          <div className="sfp-switch-header">
            <h3>Switch {switchNum}</h3>
          </div>

          {ports.map((port) => {
            const parameters = [
              { key: 'SFP_TEMP (C)', label: 'SFP_TEMP (C)', data: port['SFP_TEMP (C)'] },
              { key: 'SFP_POW_RX (dBm)', label: 'SFP_POW_RX (dBm)', data: port['SFP_POW_RX (dBm)'] },
              { key: 'SFP_POW_TX (dBm)', label: 'SFP_POW_TX (dBm)', data: port['SFP_POW_TX (dBm)'] },
              { key: 'SFP_BIAS (mA)', label: 'SFP_BIAS (mA)', data: port['SFP_BIAS (mA)'] },
              { key: 'SFP_VCC (mV)', label: 'SFP_VCC (mV)', data: port['SFP_VCC (mV)'] }
            ].filter(p => hasData(p.data));

            return (
              <div key={port.port} className="sfp-port-card">
                <div className="sfp-port-header">
                  <div className="sfp-port-title">
                    <h3>
                      {port.port}
                      {port.type && <span className="sfp-port-type">({port.type})</span>}
                    </h3>
                  </div>
                  
                  <div className="sfp-header-right">
                    {isAdmin && parameters.length > 0 && (
                      <div className="sfp-action-buttons">
                        <button 
                          className="sfp-btn sfp-btn-apply"
                          title="Применить изменения без сохранения"
                        >
                          Применить
                        </button>
                        <button 
                          className="sfp-btn sfp-btn-save"
                          title="Сохранить изменения и снять выделение"
                        >
                          Сохранить
                        </button>
                        <button 
                          className="sfp-btn sfp-btn-default"
                          title="Сбросить все параметры к значениям SFP"
                        >
                          По умолчанию
                        </button>
                      </div>
                    )}

                    <div className="sfp-state-wrapper">
                      <span className={`sfp-state ${port.state?.toLowerCase() === 'up' ? 'sfp-state-up' : port.state?.toLowerCase() === 'no_sfp' ? 'sfp-state-no-sfp' : 'sfp-state-down'}`}>
                        {port.state || 'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>

                {parameters.length > 0 ? (
                  <div className="sfp-table-wrapper">
                    <table className="sfp-table">
                    <thead>
                      <tr>
                        <th>Параметр</th>
                        <th>Статус</th>
                        <th>Факт</th>
                        <th>Мин.</th>
                        <th>Макс.</th>
                        <th>Режим</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parameters.map(({ key, label, data }) => {
                        const rowKey = `${port.port}-${key}`;
                        const isSelected = selectedRows.has(rowKey);
                        const mode = data.mode || 'sfp';

                        return (
                          <tr 
                            key={key} 
                            className={isSelected ? 'selected-row' : ''}
                            onClick={() => handleRowClick(port.port, key)}
                            style={{ cursor: isAdmin ? 'pointer' : 'default' }}
                          >
                            <td className="param-name">{label}</td>
                            <td>
                              <span className={`param-status ${getStatusClass(data.status)}`}>
                                {data.status || 'OK'}
                              </span>
                            </td>
                            <td className={`param-actual ${isOutOfRange(data.actual, data['warn-low'], data['warn-high']) ? 'out-of-range' : ''}`}>
                              {data.actual}
                            </td>
                            <td 
                              className={`param-warn ${isSelected && isAdmin ? 'editable' : ''} ${isValueModified(port.port, key, 'warn-low') ? 'modified' : ''}`}
                              onClick={(e) => isSelected && handleCellClick(port.port, key, 'warn-low', data['warn-low'], e)}
                            >
                              {editingCell === `${rowKey}-warn-low` ? (
                                <input
                                  type="text"
                                  className="edit-input"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  onBlur={() => handleCellBlur(port.port, key, 'warn-low')}
                                  onKeyDown={(e) => handleCellKeyDown(e, port.port, key, 'warn-low')}
                                  autoFocus
                                  onClick={(e) => e.stopPropagation()}
                                />
                              ) : (
                                data['warn-low'] || '-'
                              )}
                            </td>
                            <td 
                              className={`param-warn ${isSelected && isAdmin ? 'editable' : ''} ${isValueModified(port.port, key, 'warn-high') ? 'modified' : ''}`}
                              onClick={(e) => isSelected && handleCellClick(port.port, key, 'warn-high', data['warn-high'], e)}
                            >
                              {editingCell === `${rowKey}-warn-high` ? (
                                <input
                                  type="text"
                                  className="edit-input"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  onBlur={() => handleCellBlur(port.port, key, 'warn-high')}
                                  onKeyDown={(e) => handleCellKeyDown(e, port.port, key, 'warn-high')}
                                  autoFocus
                                  onClick={(e) => e.stopPropagation()}
                                />
                              ) : (
                                data['warn-high'] || '-'
                              )}
                            </td>
                            <td 
                              className="param-mode"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {isSelected && isAdmin ? (
                                <select
                                  className="mode-select"
                                  value={mode}
                                  onChange={(e) => handleModeChange(port.port, key, e.target.value, e)}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <option value="off">OFF</option>
                                  <option value="sfp">SFP</option>
                                  <option value="manual">MANUAL</option>
                                </select>
                              ) : (
                                mode.toUpperCase()
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                ) : (
                  <div className="sfp-no-ddm">
                    <p>DDM данные недоступны для этого порта</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}

      <div className="sfp-description">
        <p><strong>Параметры SFP модулей:</strong></p>
        <ul>
          <li><code>SFP_TEMP (C)</code> — текущая температура SFP модуля в градусах Цельсия</li>
          <li><code>SFP_POW_RX (dBm)</code> — мощность принимаемого оптического сигнала в dBm</li>
          <li><code>SFP_POW_TX (dBm)</code> — мощность передаваемого оптического сигнала в dBm</li>
          <li><code>SFP_BIAS (mA)</code> — ток смещения лазерного диода в миллиамперах</li>
          <li><code>SFP_VCC (mV)</code> — напряжение питания модуля в милливольтах</li>
        </ul>
        <p><strong>Режимы контроля:</strong></p>
        <ul>
          <li><code>OFF</code> — контроль отключен</li>
          <li><code>SFP</code> — используются пороги из EEPROM модуля</li>
          <li><code>MANUAL</code> — используются пользовательские пороги (Мин./Макс.)</li>
        </ul>
        <p className="sfp-note">
          Для редактирования выберите строку (для администраторов). Выбранные строки сохраняют свои значения во время автообновления каждые 5 секунд.
        </p>
      </div>

      <style>{`
        .sfp-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-top: 32px;
          margin-bottom: 24px;
        }

        .sfp-section-header h2 {
          color: #2c3e50;
          font-size: 24px;
          font-weight: 600;
          margin: 0;
        }

        .sfp-switch-section {
          margin-bottom: 40px;
        }

        .sfp-switch-section:last-child {
          margin-bottom: 0;
        }

        .sfp-switch-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 2px solid #e0e0e0;
        }

        .sfp-switch-header h3 {
          font-size: 20px;
          font-weight: 600;
          color: #2c3e50;
          margin: 0;
        }

        .sfp-port-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
          margin-bottom: 20px;
        }

        .sfp-no-ddm {
          padding: 20px;
          text-align: center;
          color: #6c757d;
          font-style: italic;
          background: #f8f9fa;
          border-radius: 4px;
          margin-top: 12px;
        }

        .sfp-no-ddm p {
          margin: 0;
        }

        .sfp-port-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 2px solid #f0f0f0;
        }

        .sfp-port-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .sfp-port-title h3 {
          margin: 0;
          font-size: 20px;
          color: #2c3e50;
          font-weight: 600;
        }

        .sfp-port-type {
          font-size: 14px;
          color: #666;
          font-weight: normal;
          margin-left: 8px;
        }

        .sfp-header-right {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-left: auto;
        }

        .sfp-action-buttons {
          display: flex;
          gap: 8px;
        }

        .sfp-btn {
          padding: 6px 16px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          background: white;
        }

        .sfp-btn-apply {
          color: #0066cc;
          border-color: #0066cc;
        }

        .sfp-btn-apply:hover {
          background: #0066cc;
          color: white;
        }

        .sfp-btn-save {
          color: #28a745;
          border-color: #28a745;
        }

        .sfp-btn-save:hover {
          background: #28a745;
          color: white;
        }

        .sfp-btn-default {
          color: #6c757d;
          border-color: #6c757d;
        }

        .sfp-btn-default:hover {
          background: #6c757d;
          color: white;
        }

        .sfp-state {
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          border: 1px solid;
        }

        .sfp-state-up {
          background: #d4edda;
          color: #155724;
          border-color: #d4edda;
        }

        .sfp-state-no-sfp {
          background: #f8f9fa;
          color: #6c757d;
          border-color: #f8f9fa;
        }

        .sfp-state-down {
          background: #f8d7da;
          color: #721c24;
          border-color: #f8d7da;
        }

        .sfp-table-wrapper {
          overflow-x: auto;
        }

        .sfp-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          table-layout: fixed;
        }

        .sfp-table thead {
          background: #f8f9fa;
        }

        .sfp-table th {
          padding: 10px 8px;
          text-align: left;
          font-weight: 600;
          color: #495057;
          border-bottom: 2px solid #dee2e6;
          white-space: nowrap;
          height: 42px;
          box-sizing: border-box;
        }

        /* Fixed column widths */
        .sfp-table th:nth-child(1),
        .sfp-table td:nth-child(1) {
          width: 180px; /* Параметр */
        }

        .sfp-table th:nth-child(2),
        .sfp-table td:nth-child(2) {
          width: 100px; /* Статус */
        }

        .sfp-table th:nth-child(3),
        .sfp-table td:nth-child(3) {
          width: 100px; /* Факт */
        }

        .sfp-table th:nth-child(4),
        .sfp-table td:nth-child(4) {
          width: 100px; /* Мин. */
        }

        .sfp-table th:nth-child(5),
        .sfp-table td:nth-child(5) {
          width: 100px; /* Макс. */
        }

        .sfp-table th:nth-child(6),
        .sfp-table td:nth-child(6) {
          width: 120px; /* Режим */
        }

        .sfp-table td {
          padding: 10px 8px;
          border-bottom: 1px solid #e9ecef;
          height: 44px;
          box-sizing: border-box;
          vertical-align: middle;
        }

        .sfp-table tbody tr:last-child td {
          border-bottom: none;
        }

        .sfp-table tbody tr:hover {
          background: #f8f9fa;
        }

        .sfp-table tbody tr.selected-row {
          background: #e3f2fd;
          box-shadow: inset 3px 0 0 #2196f3;
        }

        .sfp-table tbody tr.selected-row:hover {
          background: #bbdefb;
        }

        .param-name {
          font-weight: 500;
          color: #495057;
        }

        .param-status {
          font-weight: 600;
          text-transform: uppercase;
          font-size: 12px;
          display: inline-block;
          min-height: 24px;
          line-height: 24px;
        }

        .param-status.sfp-status-ok {
          color: #28a745;
        }

        .param-status.sfp-status-warn {
          color: #dc3545;
        }

        .param-status.sfp-status-error {
          color: #dc3545;
        }

        .param-actual {
          font-weight: 600;
          color: #212529;
          font-family: 'Courier New', monospace;
        }

        .param-actual.out-of-range {
          background-color: #f8d7da;
          color: #dc3545;
          border-left: 3px solid #dc3545;
          font-weight: 700;
        }

        .param-warn {
          color: #6c757d;
          font-family: 'Courier New', monospace;
          font-size: 12px;
        }

        .param-warn.editable {
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .param-warn.editable:hover {
          background-color: #e9ecef;
        }

        .param-warn.modified {
          background-color: #fff3cd;
          border-left: 3px solid #ffc107;
          font-weight: 600;
          color: #856404;
        }

        .edit-input {
          width: 100%;
          padding: 4px 8px;
          border: 2px solid #007bff;
          border-radius: 4px;
          font-family: 'Courier New', monospace;
          font-size: 13px;
          font-weight: 600;
          color: #212529;
          background: #fff;
          outline: none;
          height: 28px;
          box-sizing: border-box;
          line-height: 1.2;
        }

        .edit-input:focus {
          border-color: #0056b3;
        }

        .param-mode {
          color: #6c757d;
          font-size: 12px;
          text-transform: uppercase;
          min-width: 90px;
        }

        .mode-select {
          width: 100%;
          padding: 4px 6px;
          border: 1px solid #ced4da;
          border-radius: 4px;
          font-size: 12px;
          text-transform: uppercase;
          color: #6c757d;
          background: #fff;
          cursor: pointer;
          outline: none;
          transition: border-color 0.2s;
          height: 28px;
          box-sizing: border-box;
        }

        .mode-select:hover {
          border-color: #80bdff;
        }

        .mode-select:focus {
          border-color: #007bff;
          box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
        }

        .section-loading,
        .section-error,
        .section-empty {
          padding: 40px;
          text-align: center;
          color: #666;
          font-size: 16px;
        }

        .section-error {
          color: #dc3545;
        }

        .sfp-description {
          margin-top: 32px;
          padding: 20px;
          background: #f8f9fa;
          border-radius: 4px;
        }

        .sfp-description p {
          margin: 0 0 12px 0;
          color: #495057;
          font-size: 14px;
        }

        .sfp-description ul {
          margin: 0 0 12px 0;
          padding-left: 20px;
          list-style: disc;
        }

        .sfp-description li {
          margin-bottom: 8px;
          color: #495057;
          font-size: 14px;
          line-height: 1.6;
        }

        .sfp-description li code {
          font-weight: 400;
          font-size: 12px;
          color: #6c757d;
          background: #fff;
          padding: 2px 6px;
          border-radius: 3px;
          font-family: 'Courier New', monospace;
        }

        .sfp-note {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #dee2e6;
          font-style: italic;
          color: #6c757d !important;
        }

        @media (max-width: 768px) {
          .sfp-table {
            font-size: 11px;
          }

          .sfp-table th,
          .sfp-table td {
            padding: 8px 4px;
          }

          .sfp-action-buttons {
            flex-direction: column;
            gap: 4px;
          }

          .sfp-btn {
            font-size: 11px;
            padding: 4px 12px;
          }
        }
      `}</style>
    </div>
  );
}

export default SFP;

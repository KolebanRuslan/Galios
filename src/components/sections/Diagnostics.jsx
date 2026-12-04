import { useState } from 'react';
import { api } from '../../services/api';

function Diagnostics() {
  const [testResults, setTestResults] = useState([]);
  const [running, setRunning] = useState(false);

  const runDiagnostics = async () => {
    setRunning(true);
    setTestResults([]);
    
    try {
      const results = await api.post('/diagnostics/run');
      setTestResults(results);
    } catch (error) {
      console.error('Failed to run diagnostics:', error);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="diagnostics-section">
      <h2>System Diagnostics</h2>
      <div className="diagnostics-controls">
        <button 
          className="btn-primary" 
          onClick={runDiagnostics}
          disabled={running}
        >
          {running ? 'Running Tests...' : 'Run Diagnostics'}
        </button>
      </div>
      {testResults.length > 0 && (
        <div className="diagnostics-results">
          <h3>Test Results</h3>
          <table>
            <thead>
              <tr>
                <th>Test</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {testResults.map((result, index) => (
                <tr key={index}>
                  <td>{result.name}</td>
                  <td>
                    <span className={`status-badge status-${result.status}`}>
                      {result.status}
                    </span>
                  </td>
                  <td>{result.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Diagnostics;

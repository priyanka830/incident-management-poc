import React, { useState } from 'react';
import Sidebar from '../components/Layout/Sidebar';
import Topbar from '../components/Layout/Topbar';
import { incidentService } from '../services/incidentService';
import { JiraIncident } from '../types/incident.types';
import { getDateRange } from '../utils/dateUtils';

const SearchPage: React.FC = () => {
  const [product, setProduct] = useState('');
  const [severity, setSeverity] = useState('');
  const [dateRange, setDateRange] = useState('30d');
  const [searchText, setSearchText] = useState('');
  const [incidents, setIncidents] = useState<JiraIncident[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    setSearched(true);

    try {
      const { startDate, endDate } = getDateRange(dateRange);
      const results = await incidentService.searchIncidents({
        product: product || undefined,
        severity: severity || undefined,
        startDate,
        endDate,
      });

      // Filter by search text if provided
      let filteredResults = results;
      if (searchText) {
        const searchLower = searchText.toLowerCase();
        filteredResults = results.filter(
          (inc) =>
            inc.summary.toLowerCase().includes(searchLower) ||
            inc.key.toLowerCase().includes(searchLower)
        );
      }

      setIncidents(filteredResults);
    } catch (error) {
      console.error('Error searching incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['Key', 'Summary', 'Product', 'Severity', 'Created', 'Status'];
    const rows = incidents.map((inc) => [
      inc.key,
      inc.summary,
      inc.product,
      inc.severity,
      inc.created,
      inc.status,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.map((val) => `"${val}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incidents_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getSeverityClass = (severity: string): string => {
    if (severity.includes('1')) return 'sev-1';
    if (severity.includes('2')) return 'sev-2';
    if (severity.includes('3')) return 'sev-3';
    if (severity.includes('4')) return 'sev-4';
    return 'sev-3';
  };

  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <Topbar title="Incident Search" />
        <div className="content">
          <div className="filter-row">
            <label>Product:</label>
            <select value={product} onChange={(e) => setProduct(e.target.value)}>
              <option value="">All products</option>
              <option value="Aconex">Aconex</option>
              <option value="Unifier MT">Unifier MT</option>
              <option value="P6">P6</option>
              <option value="Lobby">Lobby</option>
              <option value="Opower">Opower</option>
              <option value="E&W">E&W</option>
              <option value="OPC">OPC</option>
              <option value="Comms">Comms</option>
              <option value="URI">URI</option>
              <option value="Events">Events</option>
            </select>

            <label>Severity:</label>
            <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="">All severities</option>
              <option value="Sev-1">Sev-1</option>
              <option value="Sev-2">Sev-2</option>
              <option value="Sev-3">Sev-3</option>
              <option value="Sev-4">Sev-4</option>
            </select>

            <label>Date range:</label>
            <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>

            <button className="btn btn-accent" onClick={handleSearch} disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>

          <div className="search-row">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search incident summaries, keys, or descriptions..."
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button className="btn btn-green" onClick={handleSearch} disabled={loading}>
              Go
            </button>
          </div>

          <div className="results-header">
            <div className="results-count">Found {incidents.length} incidents</div>
            <button className="btn export-btn" onClick={exportToCSV} disabled={incidents.length === 0}>
              Export CSV
            </button>
          </div>

          <div className="card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Summary</th>
                  <th>Product</th>
                  <th>Severity</th>
                  <th>Created</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {!searched ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text3)', padding: '40px' }}>
                      Use the filters above to search for incidents
                    </td>
                  </tr>
                ) : incidents.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text3)', padding: '40px' }}>
                      No incidents found matching your criteria
                    </td>
                  </tr>
                ) : (
                  incidents.map((incident) => (
                    <tr key={incident.key}>
                      <td className="mono">{incident.key}</td>
                      <td>{incident.summary}</td>
                      <td>{incident.product}</td>
                      <td>
                        <span className={`sev-pill ${getSeverityClass(incident.severity)}`}>
                          {incident.severity}
                        </span>
                      </td>
                      <td>{new Date(incident.created).toLocaleDateString()}</td>
                      <td>{incident.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;

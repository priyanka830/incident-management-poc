import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import Topbar from '../components/Layout/Topbar';
import Sidebar from '../components/Layout/Sidebar';
import { incidentService } from '../services/incidentService';
import { JiraIncident } from '../types/incident.types';
import '../styles/global.css';

interface ExtendedIncident extends JiraIncident {
  sno?: number;
  productInstance?: string;
  incDate?: string;
  monYY?: string;
  severityType?: string;
  source?: string;
  startTimeUTC?: string;
  endTimeUTC?: string;
  duration?: string;
  durationMins?: number;
  cause?: string;
  impactedService?: string;
  mitigation?: string;
  srTickets?: string;
  comments?: string;
}

const ReportsPage: React.FC = () => {
  const [product, setProduct] = useState<string>('all');
  const [severity, setSeverity] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [incidents, setIncidents] = useState<ExtendedIncident[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportGenerated, setReportGenerated] = useState(false);

  const products = [
    'All Products',
    'Aconex',
    'P6',
    'Unifier MT',
    'Primavera Cloud',
    'Field (PFM)',
    'Textura'
  ];

  const severities = ['All', 'Sev-1', 'Sev-2', 'Sev-3', 'Sev-4'];

  const formatMonYY = (dateString: string): string => {
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]}-${date.getFullYear().toString().substr(2)}`;
  };

  const calculateDuration = (start?: string, end?: string): string => {
    if (!start || !end) return 'N/A';
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours}h ${mins}m`;
  };

  const calculateDurationMins = (start?: string, end?: string): number => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffMs = endDate.getTime() - startDate.getTime();
    return Math.floor(diffMs / 60000);
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setReportGenerated(false);

    try {
      const filterParams: any = {};

      if (product !== 'all' && product !== 'All Products') {
        filterParams.product = product;
      }

      if (severity !== 'all' && severity !== 'All') {
        filterParams.severity = severity;
      }

      if (startDate) {
        filterParams.startDate = startDate;
      }

      if (endDate) {
        filterParams.endDate = endDate;
      }

      const data = await incidentService.searchIncidents(filterParams);

      // Transform data to include all required fields
      const extendedData: ExtendedIncident[] = data.map((incident, index) => ({
        ...incident,
        sno: index + 1,
        productInstance: incident.product || 'N/A',
        incDate: incident.created ? new Date(incident.created).toLocaleDateString('en-US') : 'N/A',
        monYY: incident.created ? formatMonYY(incident.created) : 'N/A',
        severityType: incident.severity || 'N/A',
        source: 'Jira',
        startTimeUTC: incident.eventStart ? new Date(incident.eventStart).toISOString() : 'N/A',
        endTimeUTC: incident.eventEnd ? new Date(incident.eventEnd).toISOString() : 'N/A',
        duration: calculateDuration(incident.eventStart?.toString(), incident.eventEnd?.toString()),
        durationMins: calculateDurationMins(incident.eventStart?.toString(), incident.eventEnd?.toString()),
        cause: 'To be analyzed',
        impactedService: incident.product || 'N/A',
        mitigation: 'In progress',
        srTickets: 'N/A',
        comments: incident.description || 'No comments',
      }));

      setIncidents(extendedData);
      setReportGenerated(true);
    } catch (err) {
      setError('Failed to generate report. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    if (incidents.length === 0) {
      alert('No data to export');
      return;
    }

    // Prepare data for export with all fields
    const exportData = incidents.map((incident) => ({
      'S.No': incident.sno,
      'Incident Ticket': incident.key,
      'Product Instance': incident.productInstance,
      'Inc Date': incident.incDate,
      'Mon-YY': incident.monYY,
      'Severity Type': incident.severityType,
      'Source': incident.source,
      'Start Time (UTC)': incident.startTimeUTC,
      'End Time (UTC)': incident.endTimeUTC,
      'Duration': incident.duration,
      'Duration (Mins)': incident.durationMins,
      'Summary': incident.summary,
      'Cause': incident.cause,
      'Impacted Service': incident.impactedService,
      'Mitigation': incident.mitigation,
      'SR Tickets': incident.srTickets,
      'Comments': incident.comments,
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    // Auto-size columns
    const maxWidth = 50;
    const colWidths = Object.keys(exportData[0] || {}).map(key => ({
      wch: Math.min(
        Math.max(
          key.length,
          ...exportData.map(row => String(row[key as keyof typeof row] || '').length)
        ),
        maxWidth
      )
    }));
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Incidents Report');

    // Generate Excel file
    const fileName = `Incident_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="app">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        <div className="content">
          {/* Compact Header with Inline Filters */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ padding: '1.5rem' }}>
              <h1 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem' }}>Incident Reports</h1>

              {/* Inline Filters Row */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                {/* Product Filter */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    marginBottom: '0.375rem',
                    color: 'var(--text2)'
                  }}>
                    Product Type
                  </label>
                  <select
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      backgroundColor: 'var(--bg3)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text)',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="all">All Products</option>
                    {products.slice(1).map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Severity Filter */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    marginBottom: '0.375rem',
                    color: 'var(--text2)'
                  }}>
                    Severity Level
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      backgroundColor: 'var(--bg3)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text)',
                      fontSize: '0.875rem'
                    }}
                  >
                    {severities.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Start Date */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    marginBottom: '0.375rem',
                    color: 'var(--text2)'
                  }}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      backgroundColor: 'var(--bg3)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>

                {/* End Date */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    marginBottom: '0.375rem',
                    color: 'var(--text2)'
                  }}>
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      backgroundColor: 'var(--bg3)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="btn-primary"
                  style={{ minWidth: '150px' }}
                >
                  {loading ? 'Generating...' : 'Generate Report'}
                </button>
                {reportGenerated && incidents.length > 0 && (
                  <button
                    onClick={exportToExcel}
                    className="btn-secondary"
                    style={{ minWidth: '150px' }}
                  >
                    📥 Export to Excel
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div style={{
              padding: '1rem',
              marginBottom: '1.5rem',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 'var(--radius-sm)',
              color: '#ef4444'
            }}>
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="card">
              <div style={{ padding: '3rem', textAlign: 'center' }}>
                <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
                <p style={{ color: 'var(--text2)' }}>Generating report...</p>
              </div>
            </div>
          )}

          {/* Results Table - Full Width */}
          {!loading && reportGenerated && (
            <div className="card">
              <div className="card-header">
                <h2>Report Results</h2>
                <span style={{
                  fontSize: '0.875rem',
                  color: 'var(--text3)',
                  fontWeight: 'normal'
                }}>
                  {incidents.length} incident{incidents.length !== 1 ? 's' : ''} found
                </span>
              </div>

              {incidents.length === 0 ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text3)' }}>
                  No incidents found matching the selected filters.
                </div>
              ) : (
                <div style={{
                  overflowX: 'auto',
                  overflowY: 'auto',
                  maxHeight: 'calc(100vh - 300px)'
                }}>
                  <table className="data-table" style={{ width: '100%', minWidth: '1600px' }}>
                    <thead style={{ position: 'sticky', top: 0, backgroundColor: 'var(--bg2)', zIndex: 1 }}>
                      <tr>
                        <th>S.No</th>
                        <th>Incident Ticket</th>
                        <th>Product Instance</th>
                        <th>Inc Date</th>
                        <th>Mon-YY</th>
                        <th>Severity Type</th>
                        <th>Source</th>
                        <th>Start Time (UTC)</th>
                        <th>End Time (UTC)</th>
                        <th>Duration</th>
                        <th>Duration (Mins)</th>
                        <th>Summary</th>
                        <th>Cause</th>
                        <th>Impacted Service</th>
                        <th>Mitigation</th>
                        <th>SR Tickets</th>
                        <th>Comments</th>
                      </tr>
                    </thead>
                    <tbody>
                      {incidents.map((incident) => (
                        <tr key={incident.key}>
                          <td>{incident.sno}</td>
                          <td className="mono">{incident.key}</td>
                          <td>{incident.productInstance}</td>
                          <td>{incident.incDate}</td>
                          <td>{incident.monYY}</td>
                          <td>
                            <span style={{
                              padding: '0.25rem 0.5rem',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              backgroundColor: incident.severityType?.includes('Sev-1') ? 'var(--red-bg)' :
                                             incident.severityType?.includes('Sev-2') ? 'var(--amber-bg)' :
                                             'rgba(78, 202, 139, 0.1)',
                              color: incident.severityType?.includes('Sev-1') ? 'var(--red)' :
                                    incident.severityType?.includes('Sev-2') ? 'var(--amber)' :
                                    'var(--green)'
                            }}>
                              {incident.severityType}
                            </span>
                          </td>
                          <td>{incident.source}</td>
                          <td style={{ fontSize: '0.75rem' }}>{incident.startTimeUTC}</td>
                          <td style={{ fontSize: '0.75rem' }}>{incident.endTimeUTC}</td>
                          <td>{incident.duration}</td>
                          <td>{incident.durationMins}</td>
                          <td style={{ maxWidth: '300px', whiteSpace: 'normal' }}>{incident.summary}</td>
                          <td>{incident.cause}</td>
                          <td>{incident.impactedService}</td>
                          <td>{incident.mitigation}</td>
                          <td>{incident.srTickets}</td>
                          <td style={{ maxWidth: '200px', whiteSpace: 'normal' }}>{incident.comments}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Initial State */}
          {!loading && !reportGenerated && (
            <div className="card">
              <div style={{
                padding: '3rem',
                textAlign: 'center',
                color: 'var(--text3)'
              }}>
                <svg
                  style={{ width: '64px', height: '64px', margin: '0 auto 1rem', opacity: 0.5 }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>No report generated yet</p>
                <p style={{ fontSize: '0.875rem' }}>
                  Select your filters above and click "Generate Report" to view incidents
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;

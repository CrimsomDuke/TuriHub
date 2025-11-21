import "../styles/status-filter.css";

interface StatusFilterProps {
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  loading?: boolean;
  statusCounts?: Record<string, number>;
}

const STATUS_OPTIONS = [
  { key: 'TODOS', label: 'Todos' },
  { key: 'ACTIVO', label: 'Activos' },
  { key: 'CANCELADO', label: 'Cancelados' }
];

export default function StatusFilter({ 
  selectedStatus, 
  onStatusChange, 
  loading = false,
  statusCounts 
}: StatusFilterProps) {
  
  const handleStatusClick = (status: string) => {
    if (!loading && status !== selectedStatus) {
      onStatusChange(status);
    }
  };

  const getCountForStatus = (status: string) => {
    if (!statusCounts) return null;
    
    if (status === 'TODOS') {
      return Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
    }
    
    return statusCounts[status] || 0;
  };

  return (
    <div className="status-filter-container">
      <div className="status-tabs">
        {STATUS_OPTIONS.map((option) => {
          const isActive = selectedStatus === option.key;
          const count = getCountForStatus(option.key);
          
          return (
            <button
              key={option.key}
              className={`status-tab ${isActive ? 'active' : ''} ${loading ? 'loading' : ''}`}
              onClick={() => handleStatusClick(option.key)}
              disabled={loading}
              aria-label={`Filtrar por ${option.label.toLowerCase()}`}
            >
              <span className="tab-label">{option.label}</span>
              {count !== null && (
                <span className="tab-count">({count})</span>
              )}
            </button>
          );
        })}
      </div>
      
      {loading && (
        <div className="filter-loading">
          <div className="loading-spinner"></div>
          <span>Filtrando paquetes...</span>
        </div>
      )}
    </div>
  );
}
import React from 'react';
import { TaskStatus } from '../types';

interface TaskFiltersProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: TaskStatus | 'Todas';
  onStatusFilterChange: (status: TaskStatus | 'Todas') => void;
  typeFilter: 'Todas' | 'Propias' | 'Compartidas';
  onTypeFilterChange: (type: 'Todas' | 'Propias' | 'Compartidas') => void;
}

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  typeFilter,
  onTypeFilterChange
}) => {
  return (
    <div className="card mb-4">
      <div className="card-body">
        <h6 className="card-title">Filtros</h6>
        
        <div className="row g-3">
          <div className="col-md-4">
            <label htmlFor="search" className="form-label">Buscar</label>
            <input
              type="text"
              className="form-control"
              id="search"
              placeholder="Buscar por nombre..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          
          <div className="col-md-4">
            <label htmlFor="status" className="form-label">Estado</label>
            <select
              className="form-select"
              id="status"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value as TaskStatus | 'Todas')}
            >
              <option value="Todas">Todas</option>
              <option value="Pendiente">Pendiente</option>
              <option value="En progreso">En progreso</option>
              <option value="Completada">Completada</option>
            </select>
          </div>
          
          <div className="col-md-4">
            <label htmlFor="type" className="form-label">Tipo</label>
            <select
              className="form-select"
              id="type"
              value={typeFilter}
              onChange={(e) => onTypeFilterChange(e.target.value as 'Todas' | 'Propias' | 'Compartidas')}
            >
              <option value="Todas">Todas</option>
              <option value="Propias">Propias</option>
              <option value="Compartidas">Compartidas</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
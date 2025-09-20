import React, { useState } from 'react';
import { Task, TaskStatus } from '../types';
import { useAuth } from '../context/AuthProvider';
import { updateTaskStatus } from '../api/taskApi';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete, onStatusChange }) => {
  const { user } = useAuth();
  const [updating, setUpdating] = useState(false);

  const canEdit = task.isOwner || task.sharedUsers?.some(su => su.userId === user?.id && su.role === 'EDITOR');
  const canDelete = task.isOwner;

  const getStatusBadgeClass = (status: TaskStatus) => {
    switch (status) {
      case 'Pendiente': return 'bg-warning text-dark';
      case 'En progreso': return 'bg-info';
      case 'Completada': return 'bg-success';
      default: return 'bg-secondary';
    }
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    if (!canEdit || updating) return;
    
    setUpdating(true);
    try {
      await updateTaskStatus(task.id, newStatus);
      onStatusChange(task.id, newStatus);
    } catch (error) {
      console.error('Error updating task status:', error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className={`card h-100 ${task.isOwner ? 'border-primary' : 'border-success'}`}>
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h5 className="card-title">{task.name}</h5>
          <div>
            <span className={`badge ${getStatusBadgeClass(task.status)} me-1`}>
              {task.status}
            </span>
            <span className={`badge ${task.isOwner ? 'bg-primary' : 'bg-success'}`}>
              {task.isOwner ? 'Propia' : 'Compartida'}
            </span>
          </div>
        </div>
        
        <p className="card-text text-muted">{task.description}</p>
        
        {task.sharedUsers && task.sharedUsers.length > 0 && (
          <div className="mb-3">
            <small className="text-muted">Compartida con:</small>
            <div className="mt-1">
              {task.sharedUsers.map((su, index) => (
                <span key={su.userId} className="badge bg-light text-dark me-1">
                  {su.username} ({su.role})
                </span>
              ))}
            </div>
          </div>
        )}
        
        <div className="mb-3">
          <label className="form-label">
            <small>Cambiar estado:</small>
          </label>
          <select
            className="form-select form-select-sm"
            value={task.status}
            onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
            disabled={!canEdit || updating}
          >
            <option value="Pendiente">Pendiente</option>
            <option value="En progreso">En progreso</option>
            <option value="Completada">Completada</option>
          </select>
        </div>
      </div>
      
      <div className="card-footer bg-transparent">
        <div className="d-flex justify-content-between">
          <div>
            {canEdit && (
              <button
                className="btn btn-sm btn-outline-primary me-2"
                onClick={() => onEdit(task)}
              >
                Editar
              </button>
            )}
            {canDelete && (
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => onDelete(task.id)}
              >
                Eliminar
              </button>
            )}
          </div>
          <small className="text-muted align-self-end">
            {new Date(task.updatedAt).toLocaleDateString()}
          </small>
        </div>
      </div>
    </div>
  );
};
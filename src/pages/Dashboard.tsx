import React, { useState, useEffect, useMemo } from 'react';
import { Task, TaskStatus, CreateTaskData } from '../types';
import { useAuth } from '../context/AuthProvider';
import { getTasks, createTask, updateTask, deleteTask } from '../api/taskApi';
import { TaskCard } from '../components/TaskCard';
import { TaskModal } from '../components/TaskModal';
import { TaskFilters } from '../components/TaskFilters';
import { ConfirmModal } from '../components/ConfirmModal';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'Todas'>('Todas');
  const [typeFilter, setTypeFilter] = useState<'Todas' | 'Propias' | 'Compartidas'>('Todas');

  const loadTasks = async () => {
    try {
      const response = await getTasks();
      setTasks(response.data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           task.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'Todas' || task.status === statusFilter;
      
      const matchesType = typeFilter === 'Todas' || 
                         (typeFilter === 'Propias' && task.isOwner) ||
                         (typeFilter === 'Compartidas' && !task.isOwner);
      
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [tasks, searchTerm, statusFilter, typeFilter]);

  const handleCreateTask = () => {
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleDeleteTask = (taskId: string) => {
    setDeletingTaskId(taskId);
    setShowConfirmModal(true);
  };

  const handleSaveTask = async (taskData: CreateTaskData | (CreateTaskData & { id: string })) => {
    setActionLoading(true);
    try {
      if ('id' in taskData) {
        // Actualizar tarea existente
        const response = await updateTask(taskData);
        setTasks(prev => prev.map(task => 
          task.id === taskData.id ? response.data : task
        ));
      } else {
        // Crear nueva tarea
        const response = await createTask(taskData);
        setTasks(prev => [response.data, ...prev]);
      }
      setShowTaskModal(false);
      setEditingTask(null);
    } catch (error) {
      console.error('Error saving task:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTaskId) return;
    
    setActionLoading(true);
    try {
      await deleteTask(deletingTaskId);
      setTasks(prev => prev.filter(task => task.id !== deletingTaskId));
      setShowConfirmModal(false);
      setDeletingTaskId(null);
    } catch (error) {
      console.error('Error deleting task:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, status } : task
    ));
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-md-8">
          <h1 className="h3 mb-0">Gestión de Tareas</h1>
          <p className="text-muted">Bienvenido, {user?.username}</p>
        </div>
        <div className="col-md-4 text-end">
          <button className="btn btn-primary me-2" onClick={handleCreateTask}>
            Nueva Tarea
          </button>
          <button className="btn btn-outline-secondary" onClick={logout}>
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Filtros */}
      <TaskFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
      />

      {/* Estadísticas */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <h5 className="card-title">Total de Tareas</h5>
              <h2 className="mb-0">{filteredTasks.length}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-dark">
            <div className="card-body">
              <h5 className="card-title">Pendientes</h5>
              <h2 className="mb-0">{filteredTasks.filter(t => t.status === 'Pendiente').length}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <h5 className="card-title">En Progreso</h5>
              <h2 className="mb-0">{filteredTasks.filter(t => t.status === 'En progreso').length}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <h5 className="card-title">Completadas</h5>
              <h2 className="mb-0">{filteredTasks.filter(t => t.status === 'Completada').length}</h2>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Tareas */}
      {filteredTasks.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted h5">No hay tareas que mostrar</p>
          <button className="btn btn-primary" onClick={handleCreateTask}>
            Crear tu primera tarea
          </button>
        </div>
      ) : (
        <div className="row">
          {filteredTasks.map(task => (
            <div key={task.id} className="col-md-6 col-lg-4 mb-4">
              <TaskCard
                task={task}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
              />
            </div>
          ))}
        </div>
      )}

      {/* Modales */}
      <TaskModal
        show={showTaskModal}
        onHide={() => {
          setShowTaskModal(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        task={editingTask}
        loading={actionLoading}
      />

      <ConfirmModal
        show={showConfirmModal}
        onHide={() => {
          setShowConfirmModal(false);
          setDeletingTaskId(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Confirmar Eliminación"
        message="¿Estás seguro de que deseas eliminar esta tarea? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        loading={actionLoading}
      />
    </div>
  );
};
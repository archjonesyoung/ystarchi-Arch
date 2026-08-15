import React, { useState, useMemo } from 'react';
import {
  Project,
  KanbanTask,
  KanbanColumnId,
  KanbanPriority,
  ArchitectureTaskStage,
  Employee,
  ToastMessage
} from '../types';
import {
  Building2,
  Kanban as KanbanIcon,
  LayoutGrid,
  BarChart3,
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  User,
  Users,
  Briefcase,
  Layers,
  Edit3,
  Trash2,
  X,
  CheckSquare,
  Square,
  Sparkles,
  ArrowUpDown,
  FileSpreadsheet,
  Flame,
  Check,
  ChevronDown
} from 'lucide-react';
import { soundManager } from '../utils/audio';

interface ProjectKanbanProps {
  projects: Project[];
  tasks: KanbanTask[];
  employees: Employee[];
  currentEmployee: Employee;
  onAddTask: (task: Omit<KanbanTask, 'id' | 'createdAt'>) => void;
  onUpdateTask: (task: KanbanTask) => void;
  onDeleteTask: (taskId: string) => void;
  onMoveTaskStatus: (taskId: string, newStatus: KanbanColumnId) => void;
  onAddProject: (project: Omit<Project, 'id'>) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const COLUMNS: { id: KanbanColumnId; label: string; color: string; bgBadge: string; description: string }[] = [
  { id: 'backlog', label: '待規劃', color: 'text-slate-400 border-slate-700', bgBadge: 'bg-slate-800 text-slate-300', description: '待排程與儲備項目' },
  { id: 'todo', label: '待處理', color: 'text-sky-400 border-sky-500/40', bgBadge: 'bg-sky-500/10 text-sky-300 border border-sky-500/30', description: '已排程，準備執行' },
  { id: 'in_progress', label: '進行中', color: 'text-amber-400 border-amber-500/40', bgBadge: 'bg-amber-500/10 text-amber-300 border border-amber-500/30', description: '設計繪圖與法規檢討中' },
  { id: 'review', label: '審查覆核', color: 'text-purple-400 border-purple-500/40', bgBadge: 'bg-purple-500/10 text-purple-300 border border-purple-500/30', description: '主持建築師/技師簽核中' },
  { id: 'done', label: '已完成', color: 'text-emerald-400 border-emerald-500/40', bgBadge: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30', description: '核准定案與成果歸檔' },
];

const STAGE_TAGS: ArchitectureTaskStage[] = [
  '方案設計',
  '法規檢討',
  '3D渲染/模型',
  '結構機電整合',
  '請照圖說',
  '施工圖繪製',
  '預算標單',
  '現勘監造',
  '業主簡報'
];

const PRIORITY_CONFIG: Record<KanbanPriority, { label: string; color: string; badge: string; iconColor: string }> = {
  urgent: { label: '特急', color: 'text-red-400', badge: 'bg-red-500/20 text-red-300 border-red-500/40', iconColor: 'text-red-400' },
  high: { label: '高', color: 'text-orange-400', badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40', iconColor: 'text-orange-400' },
  medium: { label: '中', color: 'text-amber-400', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', iconColor: 'text-amber-400' },
  low: { label: '低', color: 'text-slate-400', badge: 'bg-slate-700/60 text-slate-300 border-slate-600', iconColor: 'text-slate-400' }
};

export const ProjectKanban: React.FC<ProjectKanbanProps> = ({
  projects,
  tasks,
  employees,
  currentEmployee,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onMoveTaskStatus,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onAddToast
}) => {
  // View mode
  const [viewMode, setViewMode] = useState<'kanban' | 'overview' | 'workload'>('kanban');

  // Filters
  const [selectedProjectId, setSelectedProjectId] = useState<string>('ALL');
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [selectedStage, setSelectedStage] = useState<string>('ALL');
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<KanbanTask | null>(null);
  const [taskModalDefaultColumn, setTaskModalDefaultColumn] = useState<KanbanColumnId>('todo');

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Drag and drop active item
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<KanbanColumnId | null>(null);

  // Employee Map for quick lookup
  const employeeMap = useMemo(() => {
    const map = new Map<number, Employee>();
    employees.forEach((emp) => map.set(emp.id, emp));
    return map;
  }, [employees]);

  // Project Map for quick lookup
  const projectMap = useMemo(() => {
    const map = new Map<string, Project>();
    projects.forEach((prj) => map.set(prj.id, prj));
    return map;
  }, [projects]);

  // Filtered Tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (selectedProjectId !== 'ALL' && task.projectId !== selectedProjectId) return false;
      if (selectedAssigneeId !== 'ALL') {
        if (selectedAssigneeId === 'MINE') {
          if (task.assigneeId !== currentEmployee.id) return false;
        } else {
          if (task.assigneeId !== Number(selectedAssigneeId)) return false;
        }
      }
      if (selectedPriority !== 'ALL' && task.priority !== selectedPriority) return false;
      if (selectedStage !== 'ALL' && task.stageTag !== selectedStage) return false;
      if (searchKeyword.trim()) {
        const query = searchKeyword.toLowerCase();
        const project = projectMap.get(task.projectId);
        const assignee = employeeMap.get(task.assigneeId);
        const matchTitle = task.title.toLowerCase().includes(query);
        const matchDesc = task.description.toLowerCase().includes(query);
        const matchProject = project?.name.toLowerCase().includes(query);
        const matchAssignee = assignee?.name.toLowerCase().includes(query);
        if (!matchTitle && !matchDesc && !matchProject && !matchAssignee) return false;
      }
      return true;
    });
  }, [tasks, selectedProjectId, selectedAssigneeId, selectedPriority, selectedStage, searchKeyword, currentEmployee, projectMap, employeeMap]);

  // Tasks grouped by column
  const columnTasks = useMemo(() => {
    const grouped: Record<KanbanColumnId, KanbanTask[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      review: [],
      done: []
    };
    filteredTasks.forEach((t) => {
      if (grouped[t.status]) {
        grouped[t.status].push(t);
      } else {
        grouped.todo.push(t);
      }
    });
    return grouped;
  }, [filteredTasks]);

  // Statistics
  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const review = tasks.filter((t) => t.status === 'review').length;
    const urgent = tasks.filter((t) => t.priority === 'urgent' && t.status !== 'done').length;
    const totalEstimated = tasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0);
    const totalSpent = tasks.reduce((acc, t) => acc + (t.spentHours || 0), 0);
    return { total, done, inProgress, review, urgent, totalEstimated, totalSpent };
  }, [tasks]);

  // Workload by Employee
  const employeeWorkload = useMemo(() => {
    return employees.map((emp) => {
      const empTasks = tasks.filter((t) => t.assigneeId === emp.id);
      const activeTasks = empTasks.filter((t) => t.status !== 'done');
      const completedTasks = empTasks.filter((t) => t.status === 'done');
      const urgentCount = activeTasks.filter((t) => t.priority === 'urgent').length;
      const estHours = activeTasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
      const spentHours = empTasks.reduce((sum, t) => sum + (t.spentHours || 0), 0);
      return {
        employee: emp,
        totalTasks: empTasks.length,
        activeTasks: activeTasks.length,
        completedTasks: completedTasks.length,
        urgentCount,
        estHours,
        spentHours,
        tasks: empTasks
      };
    });
  }, [employees, tasks]);

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, colId: KanbanColumnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetCol: KanbanColumnId) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      const task = tasks.find((t) => t.id === taskId);
      if (task && task.status !== targetCol) {
        onMoveTaskStatus(taskId, targetCol);
        soundManager.playSuccessChime();
        onAddToast({
          type: 'success',
          title: '任務狀態已更新',
          message: `已將「${task.title}」移動至【${COLUMNS.find((c) => c.id === targetCol)?.label}】`
        });
      }
    }
    setDraggedTaskId(null);
  };

  // Quick move step
  const handleQuickMove = (taskId: string, direction: 'prev' | 'next', currentStatus: KanbanColumnId) => {
    const colOrder: KanbanColumnId[] = ['backlog', 'todo', 'in_progress', 'review', 'done'];
    const currentIndex = colOrder.indexOf(currentStatus);
    if (currentIndex === -1) return;

    let targetIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (targetIndex >= 0 && targetIndex < colOrder.length) {
      const newStatus = colOrder[targetIndex];
      onMoveTaskStatus(taskId, newStatus);
      soundManager.playClick();
      const task = tasks.find((t) => t.id === taskId);
      onAddToast({
        type: 'info',
        title: '任務移轉',
        message: `已將「${task?.title}」移動至【${COLUMNS.find((c) => c.id === newStatus)?.label}】`
      });
    }
  };

  // Open task modal for create
  const handleOpenCreateTask = (defaultCol: KanbanColumnId = 'todo') => {
    setEditingTask(null);
    setTaskModalDefaultColumn(defaultCol);
    setIsTaskModalOpen(true);
    soundManager.playClick();
  };

  // Open task modal for edit
  const handleOpenEditTask = (task: KanbanTask) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
    soundManager.playClick();
  };

  // Open project modal for create
  const handleOpenCreateProject = () => {
    setEditingProject(null);
    setIsProjectModalOpen(true);
    soundManager.playClick();
  };

  // Open project modal for edit
  const handleOpenEditProject = (prj: Project) => {
    setEditingProject(prj);
    setIsProjectModalOpen(true);
    soundManager.playClick();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner & Stats Summary */}
      <div className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-amber-500/20">
                <KanbanIcon className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                  建築專案看板系統
                  <span className="text-xs font-mono font-normal bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                    PROJECT KANBAN
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  全流程建築專案排程、執照送審、法規檢討、3D繪圖與監造進度視覺化看板
                </p>
              </div>
            </div>
          </div>

          {/* View switcher & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* View Mode Buttons */}
            <div className="bg-slate-950/80 p-1 rounded-xl border border-slate-800 flex items-center gap-1">
              <button
                id="btn-view-kanban"
                onClick={() => {
                  setViewMode('kanban');
                  soundManager.playClick();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  viewMode === 'kanban'
                    ? 'bg-amber-500 text-slate-950 font-semibold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <KanbanIcon className="w-3.5 h-3.5" />
                <span>看板視圖</span>
              </button>
              <button
                id="btn-view-overview"
                onClick={() => {
                  setViewMode('overview');
                  soundManager.playClick();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  viewMode === 'overview'
                    ? 'bg-amber-500 text-slate-950 font-semibold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>專案總覽 ({projects.length})</span>
              </button>
              <button
                id="btn-view-workload"
                onClick={() => {
                  setViewMode('workload');
                  soundManager.playClick();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  viewMode === 'workload'
                    ? 'bg-amber-500 text-slate-950 font-semibold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>同仁工作負荷</span>
              </button>
            </div>

            {/* Action Buttons */}
            <button
              id="btn-add-project"
              onClick={handleOpenCreateProject}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-3 py-2 rounded-xl text-xs font-medium border border-slate-700 transition shadow-sm"
            >
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>新增專案</span>
            </button>
            <button
              id="btn-add-task"
              onClick={() => handleOpenCreateTask('todo')}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-semibold shadow-md shadow-amber-500/20 transition transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>新增看板任務</span>
            </button>
          </div>
        </div>

        {/* Quick KPI Stats Counter */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 mt-4 pt-4 border-t border-slate-800">
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-slate-400">總專案數</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-bold text-slate-100">{projects.length}</span>
              <span className="text-[10px] text-slate-500">個進行中</span>
            </div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-slate-400">看板任務總數</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-bold text-slate-100">{stats.total}</span>
              <span className="text-[10px] text-slate-500">件</span>
            </div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-amber-400 font-medium">進行中任務</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-bold text-amber-400">{stats.inProgress}</span>
              <span className="text-[10px] text-slate-500">件</span>
            </div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-purple-400 font-medium">審查覆核中</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-bold text-purple-300">{stats.review}</span>
              <span className="text-[10px] text-slate-500">件待審</span>
            </div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-emerald-400 font-medium">已完成結案</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-bold text-emerald-400">{stats.done}</span>
              <span className="text-[10px] text-emerald-500 font-mono">
                ({stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0}%)
              </span>
            </div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-red-400 font-medium flex items-center gap-1">
              <Flame className="w-3 h-3 text-red-400 animate-pulse" /> 特急任務
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-bold text-red-400">{stats.urgent}</span>
              <span className="text-[10px] text-red-500">需優先處理</span>
            </div>
          </div>
        </div>
      </div>

      {/* Control & Multi-Filter Bar */}
      <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-xl p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Filters */}
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            {/* Search Input */}
            <div className="relative min-w-[180px] max-w-xs flex-1">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="input-kanban-search"
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜尋任務、專案或負責人..."
                className="w-full bg-slate-950/80 text-slate-200 text-xs pl-8 pr-7 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500 transition"
              />
              {searchKeyword && (
                <button
                  onClick={() => setSearchKeyword('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Project Filter */}
            <select
              id="select-filter-project"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-slate-950/80 text-slate-300 text-xs px-2.5 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">🏢 全部建築專案 ({projects.length})</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} · {p.name}
                </option>
              ))}
            </select>

            {/* Assignee Filter */}
            <select
              id="select-filter-assignee"
              value={selectedAssigneeId}
              onChange={(e) => setSelectedAssigneeId(e.target.value)}
              className="bg-slate-950/80 text-slate-300 text-xs px-2.5 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">👤 全部負責同仁</option>
              <option value="MINE">⭐ 只看我的任務 ({currentEmployee.name})</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.title})
                </option>
              ))}
            </select>

            {/* Priority Filter */}
            <select
              id="select-filter-priority"
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="bg-slate-950/80 text-slate-300 text-xs px-2.5 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">🎯 優先度: 全部</option>
              <option value="urgent">🔴 特急 (Urgent)</option>
              <option value="high">🟠 高 (High)</option>
              <option value="medium">🟡 中 (Medium)</option>
              <option value="low">⚪ 低 (Low)</option>
            </select>

            {/* Stage Filter */}
            <select
              id="select-filter-stage"
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="bg-slate-950/80 text-slate-300 text-xs px-2.5 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">📐 工作類別: 全部</option>
              {STAGE_TAGS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Right: Quick "My Tasks" toggle & Filter reset */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedAssigneeId(selectedAssigneeId === 'MINE' ? 'ALL' : 'MINE');
                soundManager.playClick();
              }}
              className={`text-xs px-3 py-1.5 rounded-lg border transition flex items-center gap-1.5 ${
                selectedAssigneeId === 'MINE'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-semibold'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>我的任務</span>
            </button>
            {(selectedProjectId !== 'ALL' ||
              selectedAssigneeId !== 'ALL' ||
              selectedPriority !== 'ALL' ||
              selectedStage !== 'ALL' ||
              searchKeyword) && (
              <button
                onClick={() => {
                  setSelectedProjectId('ALL');
                  setSelectedAssigneeId('ALL');
                  setSelectedPriority('ALL');
                  setSelectedStage('ALL');
                  setSearchKeyword('');
                  soundManager.playClick();
                }}
                className="text-xs text-slate-400 hover:text-amber-400 underline px-1.5 py-1"
              >
                重設篩選
              </button>
            )}
          </div>
        </div>
      </div>

      {/* MAIN VIEW 1: KANBAN BOARD */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start min-h-[550px]">
          {COLUMNS.map((col) => {
            const colTaskList = columnTasks[col.id] || [];
            const colTotalHours = colTaskList.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
            const isOver = dragOverColumn === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`bg-slate-900/70 backdrop-blur rounded-2xl border transition-all duration-200 flex flex-col max-h-[820px] ${
                  isOver
                    ? 'border-amber-500 bg-amber-500/5 ring-2 ring-amber-500/30'
                    : 'border-slate-800 hover:border-slate-700/80'
                }`}
              >
                {/* Column Header */}
                <div className="p-3.5 border-b border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      col.id === 'backlog' ? 'bg-slate-500' :
                      col.id === 'todo' ? 'bg-sky-400' :
                      col.id === 'in_progress' ? 'bg-amber-400 animate-pulse' :
                      col.id === 'review' ? 'bg-purple-400' : 'bg-emerald-400'
                    }`} />
                    <h3 className="font-semibold text-sm text-slate-200">{col.label}</h3>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${col.bgBadge}`}>
                      {colTaskList.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono" title="預估總工時">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>{colTotalHours}h</span>
                  </div>
                </div>

                {/* Task Cards Scroll Container */}
                <div className="p-3 space-y-3 overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-slate-700 min-h-[140px]">
                  {colTaskList.length === 0 ? (
                    <div className="h-32 border-2 border-dashed border-slate-800/80 rounded-xl flex flex-col items-center justify-center text-slate-600 text-xs p-4 text-center">
                      <span>無任務</span>
                      <span className="text-[10px] text-slate-600 mt-1">可將卡片拖曳至此</span>
                    </div>
                  ) : (
                    colTaskList.map((task) => {
                      const project = projectMap.get(task.projectId);
                      const assignee = employeeMap.get(task.assigneeId);
                      const priorityInfo = PRIORITY_CONFIG[task.priority];
                      const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
                      const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

                      return (
                        <div
                          key={task.id}
                          id={`card-task-${task.id}`}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onClick={() => handleOpenEditTask(task)}
                          className={`bg-slate-950/90 border rounded-xl p-3.5 shadow-md hover:shadow-xl transition-all cursor-grab active:cursor-grabbing group relative ${
                            draggedTaskId === task.id ? 'opacity-40 scale-95' : 'hover:-translate-y-0.5'
                          } ${
                            task.priority === 'urgent' && task.status !== 'done'
                              ? 'border-red-500/50 bg-gradient-to-b from-red-950/20 to-slate-950/90'
                              : 'border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {/* Project Tag & Priority Badge */}
                          <div className="flex items-center justify-between gap-1.5 mb-2">
                            <div className="flex items-center gap-1.5 overflow-hidden">
                              <span
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{ backgroundColor: project?.color || '#f59e0b' }}
                              />
                              <span
                                className="text-[10px] font-mono font-medium truncate text-slate-400"
                                title={project?.name}
                              >
                                {project?.code || 'PRJ'}
                              </span>
                            </div>

                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${priorityInfo.badge}`}
                            >
                              {priorityInfo.label}
                            </span>
                          </div>

                          {/* Task Title */}
                          <h4 className="font-semibold text-xs text-slate-100 group-hover:text-amber-300 transition line-clamp-2 mb-1.5">
                            {task.title}
                          </h4>

                          {/* Architectural Stage Tag */}
                          <div className="mb-2.5">
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-sans">
                              {task.stageTag}
                            </span>
                          </div>

                          {/* Subtasks Progress if any */}
                          {task.subtasks.length > 0 && (
                            <div className="mb-2.5 bg-slate-900/90 p-1.5 rounded-lg border border-slate-800/80">
                              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                                <span className="flex items-center gap-1">
                                  <CheckSquare className="w-3 h-3 text-amber-400" />
                                  子項目
                                </span>
                                <span className="font-mono text-slate-300">
                                  {completedSubtasks}/{task.subtasks.length}
                                </span>
                              </div>
                              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className={`h-full transition-all duration-300 ${
                                    completedSubtasks === task.subtasks.length
                                      ? 'bg-emerald-400'
                                      : 'bg-amber-400'
                                  }`}
                                  style={{
                                    width: `${(completedSubtasks / task.subtasks.length) * 100}%`
                                  }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Card Footer: Due Date & Assignee */}
                          <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                            {/* Due Date */}
                            <div
                              className={`flex items-center gap-1 font-mono text-[10px] ${
                                isOverdue ? 'text-red-400 font-bold animate-pulse' : 'text-slate-400'
                              }`}
                              title={isOverdue ? '任務已逾期！' : '預定完成日'}
                            >
                              <Calendar className="w-3 h-3" />
                              <span>{task.dueDate ? task.dueDate.slice(5) : '無期限'}</span>
                              {isOverdue && <span className="text-[9px] bg-red-500/30 px-1 rounded">逾期</span>}
                            </div>

                            {/* Assignee Avatar */}
                            {assignee ? (
                              <div className="flex items-center gap-1.5" title={`${assignee.name} (${assignee.title})`}>
                                <img
                                  src={assignee.avatar}
                                  alt={assignee.name}
                                  className="w-5 h-5 rounded-full object-cover ring-1 ring-amber-500/40"
                                />
                                <span className="text-[10px] text-slate-300 font-medium">
                                  {assignee.name}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-500">未指派</span>
                            )}
                          </div>

                          {/* Quick Move Arrows (Hover overlay) */}
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-2 bg-slate-900/95 border border-slate-700 rounded-lg p-0.5 flex items-center shadow-lg"
                          >
                            {col.id !== 'backlog' && (
                              <button
                                title="移至上一欄"
                                onClick={() => handleQuickMove(task.id, 'prev', col.id)}
                                className="p-1 hover:bg-slate-800 text-slate-300 hover:text-amber-300 rounded"
                              >
                                <ChevronLeft className="w-3 h-3" />
                              </button>
                            )}
                            {col.id !== 'done' && (
                              <button
                                title="移至下一欄"
                                onClick={() => handleQuickMove(task.id, 'next', col.id)}
                                className="p-1 hover:bg-slate-800 text-slate-300 hover:text-amber-300 rounded"
                              >
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Quick Add Button at Bottom of Column */}
                <div className="p-2.5 border-t border-slate-800/80 bg-slate-950/40">
                  <button
                    onClick={() => handleOpenCreateTask(col.id)}
                    className="w-full py-1.5 px-3 rounded-lg text-xs text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition flex items-center justify-center gap-1.5 border border-dashed border-slate-800 hover:border-slate-700"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    <span>新增此欄任務</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MAIN VIEW 2: PROJECT OVERVIEW */}
      {viewMode === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
            {projects.map((project) => {
              const leadEmp = employeeMap.get(project.leadId);
              const prjTasks = tasks.filter((t) => t.projectId === project.id);
              const prjDone = prjTasks.filter((t) => t.status === 'done').length;
              const prjUrgent = prjTasks.filter((t) => t.priority === 'urgent' && t.status !== 'done').length;

              return (
                <div
                  key={project.id}
                  className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg relative overflow-hidden group transition"
                >
                  {/* Color top accent line */}
                  <div
                    className="absolute top-0 left-0 right-0 h-1.5"
                    style={{ backgroundColor: project.color }}
                  />

                  {/* Top: Code, Category, Stage */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                          {project.code}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {project.category}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/30">
                          階段: {project.stage}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-100 group-hover:text-amber-300 transition">
                        {project.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditProject(project)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition"
                        title="編輯專案資訊"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedProjectId(project.id);
                          setViewMode('kanban');
                          soundManager.playClick();
                        }}
                        className="p-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg transition text-xs flex items-center gap-1 font-medium"
                        title="開啟此專案看板"
                      >
                        <KanbanIcon className="w-3.5 h-3.5" />
                        <span>看板</span>
                      </button>
                    </div>
                  </div>

                  {/* Project description & location */}
                  <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                    {project.description || '無詳細備註說明。'}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 mb-4">
                    <div>
                      <span className="text-slate-500 block text-[10px]">業主委託單位</span>
                      <span className="font-medium">{project.client}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">基地位置</span>
                      <span className="font-medium truncate block">{project.location}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">起訖期程</span>
                      <span className="font-mono text-[11px] text-slate-300">
                        {project.startDate} ~ {project.deadline}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">專案主持 / 負責人</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {leadEmp && (
                          <img
                            src={leadEmp.avatar}
                            alt={leadEmp.name}
                            className="w-4 h-4 rounded-full object-cover"
                          />
                        )}
                        <span className="font-medium text-slate-200">{leadEmp?.name || '未指定'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar & KPI stats */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">專案總體推進進度</span>
                      <span className="font-bold font-mono text-amber-400">{project.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-500"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Bottom: Team Members & Tasks summary */}
                  <div className="flex items-center justify-between pt-3 mt-4 border-t border-slate-800/80 text-xs">
                    {/* Team Members Avatars */}
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-slate-500 mr-1">團隊:</span>
                      <div className="flex -space-x-1.5 overflow-hidden">
                        {project.memberIds.map((memId) => {
                          const mem = employeeMap.get(memId);
                          if (!mem) return null;
                          return (
                            <img
                              key={mem.id}
                              src={mem.avatar}
                              alt={mem.name}
                              title={`${mem.name} (${mem.title})`}
                              className="w-6 h-6 rounded-full object-cover border-2 border-slate-900"
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Task count badge */}
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span>任務: {prjDone}/{prjTasks.length} 完成</span>
                      {prjUrgent > 0 && (
                        <span className="text-red-400 font-bold flex items-center gap-0.5">
                          <Flame className="w-3 h-3 text-red-400" /> {prjUrgent} 急件
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MAIN VIEW 3: WORKLOAD & LIST */}
      {viewMode === 'workload' && (
        <div className="space-y-6">
          {/* Workload Distribution Cards */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <h3 className="text-base font-bold text-slate-100 mb-1 flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-400" />
              全所 6 位同仁專案任務與工作負荷分析
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              監控各同仁在辦任務量、特急案件與預估工時分配，確保工作負荷均衡。
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {employeeWorkload.map(({ employee, activeTasks, completedTasks, urgentCount, estHours }) => {
                const isCurrent = employee.id === currentEmployee.id;

                return (
                  <div
                    key={employee.id}
                    className={`bg-slate-950/80 border rounded-xl p-4 transition ${
                      isCurrent
                        ? 'border-amber-500/50 ring-1 ring-amber-500/20'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Member header */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={employee.avatar}
                          alt={employee.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-700"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm text-slate-100">{employee.name}</span>
                            {isCurrent && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-mono">
                                目前使用者
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400">{employee.title} · {employee.dept}</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats metrics */}
                    <div className="grid grid-cols-3 gap-2 text-center bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 mb-3 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block">待辦任務</span>
                        <span className="font-bold text-amber-400 text-sm">{activeTasks}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">特急任務</span>
                        <span className={`font-bold text-sm ${urgentCount > 0 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`}>
                          {urgentCount}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">已完工結案</span>
                        <span className="font-bold text-emerald-400 text-sm">{completedTasks}</span>
                      </div>
                    </div>

                    {/* Hours bar */}
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>預估待辦工時</span>
                        <span className="font-mono text-slate-200 font-medium">{estHours} 小時</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full ${
                            estHours > 30 ? 'bg-red-400' : estHours > 15 ? 'bg-amber-400' : 'bg-emerald-400'
                          }`}
                          style={{ width: `${Math.min((estHours / 40) * 100, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Quick filter tasks button */}
                    <button
                      onClick={() => {
                        setSelectedAssigneeId(String(employee.id));
                        setViewMode('kanban');
                        soundManager.playClick();
                      }}
                      className="w-full mt-3 py-1.5 text-xs text-slate-300 hover:text-amber-300 bg-slate-800/80 hover:bg-slate-800 rounded-lg transition border border-slate-700/60"
                    >
                      檢視 {employee.name} 的任務看板 ({activeTasks})
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Task Table View */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-amber-400" />
                所有看板任務清單詳細表格 ({filteredTasks.length})
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 text-slate-400 text-[11px] uppercase border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3">專案代碼</th>
                    <th className="py-3 px-3">任務標題</th>
                    <th className="py-3 px-3">工作類別</th>
                    <th className="py-3 px-3">狀態</th>
                    <th className="py-3 px-3">優先度</th>
                    <th className="py-3 px-3">負責同仁</th>
                    <th className="py-3 px-3">預定截止日</th>
                    <th className="py-3 px-3">預估/耗時</th>
                    <th className="py-3 px-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredTasks.map((t) => {
                    const prj = projectMap.get(t.projectId);
                    const ass = employeeMap.get(t.assigneeId);
                    const col = COLUMNS.find((c) => c.id === t.status);
                    const pri = PRIORITY_CONFIG[t.priority];

                    return (
                      <tr
                        key={t.id}
                        className="hover:bg-slate-800/40 transition cursor-pointer"
                        onClick={() => handleOpenEditTask(t)}
                      >
                        <td className="py-3 px-3 font-mono font-medium text-amber-400">
                          {prj?.code || 'PRJ'}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-100 max-w-xs truncate">
                          {t.title}
                        </td>
                        <td className="py-3 px-3">
                          <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300 border border-slate-700">
                            {t.stageTag}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${col?.bgBadge}`}>
                            {col?.label}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${pri.badge}`}>
                            {pri.label}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {ass ? (
                            <div className="flex items-center gap-1.5">
                              <img
                                src={ass.avatar}
                                alt={ass.name}
                                className="w-5 h-5 rounded-full object-cover"
                              />
                              <span>{ass.name}</span>
                            </div>
                          ) : (
                            <span className="text-slate-500">未指派</span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-mono text-[11px]">
                          {t.dueDate || '無'}
                        </td>
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                          {t.spentHours}h / {t.estimatedHours}h
                        </td>
                        <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleOpenEditTask(t)}
                            className="p-1 text-slate-400 hover:text-amber-400 transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: CREATE / EDIT TASK MODAL                                         */}
      {/* ========================================================================= */}
      {isTaskModalOpen && (
        <TaskModal
          task={editingTask}
          defaultColumn={taskModalDefaultColumn}
          projects={projects}
          employees={employees}
          onClose={() => setIsTaskModalOpen(false)}
          onSave={(taskData) => {
            if (editingTask) {
              onUpdateTask({
                ...editingTask,
                ...taskData
              });
              onAddToast({
                type: 'success',
                title: '任務已更新',
                message: `已成功儲存任務「${taskData.title}」`
              });
            } else {
              onAddTask(taskData);
              onAddToast({
                type: 'success',
                title: '任務已建立',
                message: `成功新增任務「${taskData.title}」`
              });
            }
            setIsTaskModalOpen(false);
            soundManager.playSuccessChime();
          }}
          onDelete={(taskId) => {
            onDeleteTask(taskId);
            onAddToast({
              type: 'info',
              title: '任務已刪除',
              message: '已從看板移除此任務'
            });
            setIsTaskModalOpen(false);
            soundManager.playClick();
          }}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: CREATE / EDIT PROJECT MODAL                                      */}
      {/* ========================================================================= */}
      {isProjectModalOpen && (
        <ProjectModal
          project={editingProject}
          employees={employees}
          onClose={() => setIsProjectModalOpen(false)}
          onSave={(projectData) => {
            if (editingProject) {
              onUpdateProject({
                ...editingProject,
                ...projectData
              });
              onAddToast({
                type: 'success',
                title: '專案已更新',
                message: `已更新專案「${projectData.name}」`
              });
            } else {
              onAddProject(projectData);
              onAddToast({
                type: 'success',
                title: '專案已建立',
                message: `成功新增建築專案「${projectData.name}」`
              });
            }
            setIsProjectModalOpen(false);
            soundManager.playSuccessChime();
          }}
          onDelete={(projectId) => {
            onDeleteProject(projectId);
            onAddToast({
              type: 'warning',
              title: '專案已刪除',
              message: '已移除該建築專案'
            });
            setIsProjectModalOpen(false);
            soundManager.playClick();
          }}
        />
      )}
    </div>
  );
};

// =============================================================================
// SUB-COMPONENT: Task Modal
// =============================================================================
interface TaskModalProps {
  task: KanbanTask | null;
  defaultColumn: KanbanColumnId;
  projects: Project[];
  employees: Employee[];
  onClose: () => void;
  onSave: (taskData: Omit<KanbanTask, 'id' | 'createdAt'>) => void;
  onDelete: (taskId: string) => void;
}

const TaskModal: React.FC<TaskModalProps> = ({
  task,
  defaultColumn,
  projects,
  employees,
  onClose,
  onSave,
  onDelete
}) => {
  const [projectId, setProjectId] = useState<string>(task ? task.projectId : projects[0]?.id || '');
  const [title, setTitle] = useState<string>(task ? task.title : '');
  const [description, setDescription] = useState<string>(task ? task.description : '');
  const [status, setStatus] = useState<KanbanColumnId>(task ? task.status : defaultColumn);
  const [priority, setPriority] = useState<KanbanPriority>(task ? task.priority : 'medium');
  const [stageTag, setStageTag] = useState<ArchitectureTaskStage>(task ? task.stageTag : '方案設計');
  const [assigneeId, setAssigneeId] = useState<number>(task ? task.assigneeId : employees[0]?.id || 1);
  const [dueDate, setDueDate] = useState<string>(task ? task.dueDate : new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
  const [estimatedHours, setEstimatedHours] = useState<number>(task ? task.estimatedHours : 8);
  const [spentHours, setSpentHours] = useState<number>(task ? task.spentHours : 0);
  const [subtasks, setSubtasks] = useState<{ id: string; title: string; completed: boolean }[]>(
    task ? task.subtasks : []
  );
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}`,
        title: newSubtaskTitle.trim(),
        completed: false
      }
    ]);
    setNewSubtaskTitle('');
    soundManager.playClick();
  };

  const handleToggleSubtaskLocal = (id: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
    soundManager.playClick();
  };

  const handleDeleteSubtaskLocal = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
    soundManager.playClick();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('請填寫任務名稱');
      return;
    }

    onSave({
      projectId,
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      stageTag,
      assigneeId: Number(assigneeId),
      dueDate,
      estimatedHours: Number(estimatedHours) || 0,
      spentHours: Number(spentHours) || 0,
      subtasks
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl my-8">
        {/* Modal Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <KanbanIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                {task ? '編輯看板任務' : '新增建築看板任務'}
              </h3>
              <p className="text-xs text-slate-400">填寫任務階段、優先度、負責同仁與工作清單</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto scrollbar-thin">
          {/* Project & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                所屬建築專案 <span className="text-red-400">*</span>
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} - {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                任務名稱 / 工作項目 <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：建管處掛件前法規檢討與日照分析"
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              任務詳細說明
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="說明設計重點、圖說標準、各專業顧問技師溝通事項或審查要求..."
              className="w-full bg-slate-950 text-slate-200 text-xs p-3 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 leading-relaxed"
            />
          </div>

          {/* Column Status, Priority, Stage */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                看板狀態欄位
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as KanbanColumnId)}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              >
                {COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.label} ({col.description})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                優先程度
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as KanbanPriority)}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              >
                <option value="urgent">🔴 特急 (Urgent)</option>
                <option value="high">🟠 高 (High)</option>
                <option value="medium">🟡 中 (Medium)</option>
                <option value="low">⚪ 低 (Low)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                工作類別標籤
              </label>
              <select
                value={stageTag}
                onChange={(e) => setStageTag(e.target.value as ArchitectureTaskStage)}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              >
                {STAGE_TAGS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Assignee, Due Date, Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                指派負責同仁
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(Number(e.target.value))}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.title})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                預定完成日
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                預估工時 (hr)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                已耗工時 (hr)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={spentHours}
                onChange={(e) => setSpentHours(Number(e.target.value))}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Subtasks checklist */}
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-amber-400" />
                子任務核檢清單 Checklist ({subtasks.filter((s) => s.completed).length}/{subtasks.length})
              </label>
            </div>

            {/* List of subtasks */}
            <div className="space-y-1.5 mb-3 max-h-36 overflow-y-auto">
              {subtasks.map((st) => (
                <div
                  key={st.id}
                  className="flex items-center justify-between gap-2 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleSubtaskLocal(st.id)}
                    className="flex items-center gap-2 text-xs flex-1 text-left"
                  >
                    {st.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500 flex-shrink-0" />
                    )}
                    <span className={st.completed ? 'line-through text-slate-500' : 'text-slate-200'}>
                      {st.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSubtaskLocal(st.id)}
                    className="text-slate-500 hover:text-red-400 p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {subtasks.length === 0 && (
                <p className="text-xs text-slate-500 italic py-1">尚未建立子任務</p>
              )}
            </div>

            {/* Add Subtask Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                placeholder="輸入子工項名稱後按 Enter 或點擊新增..."
                className="flex-1 bg-slate-900 text-slate-200 text-xs px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-700 transition"
              >
                + 加入
              </button>
            </div>
          </div>

          {/* Modal Footer actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            {task ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`確定要刪除「${task.title}」任務嗎？`)) {
                    onDelete(task.id);
                  }
                }}
                className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 px-3 py-2 rounded-xl transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>刪除任務</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/20 transition transform active:scale-95"
              >
                {task ? '儲存變更' : '確認建立任務'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// =============================================================================
// SUB-COMPONENT: Project Modal
// =============================================================================
interface ProjectModalProps {
  project: Project | null;
  employees: Employee[];
  onClose: () => void;
  onSave: (projectData: Omit<Project, 'id'>) => void;
  onDelete: (projectId: string) => void;
}

const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  employees,
  onClose,
  onSave,
  onDelete
}) => {
  const [code, setCode] = useState<string>(project ? project.code : `PRJ-${new Date().getFullYear()}-X`);
  const [name, setName] = useState<string>(project ? project.name : '');
  const [category, setCategory] = useState<any>(project ? project.category : '住宅新建');
  const [stage, setStage] = useState<any>(project ? project.stage : '概念方案');
  const [client, setClient] = useState<string>(project ? project.client : '');
  const [location, setLocation] = useState<string>(project ? project.location : '');
  const [leadId, setLeadId] = useState<number>(project ? project.leadId : employees[0]?.id || 1);
  const [memberIds, setMemberIds] = useState<number[]>(project ? project.memberIds : [1, 2]);
  const [startDate, setStartDate] = useState<string>(project ? project.startDate : new Date().toISOString().split('T')[0]);
  const [deadline, setDeadline] = useState<string>(project ? project.deadline : new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0]);
  const [progress, setProgress] = useState<number>(project ? project.progress : 10);
  const [color, setColor] = useState<string>(project ? project.color : '#f59e0b');
  const [description, setDescription] = useState<string>(project ? project.description || '' : '');

  const toggleMember = (id: number) => {
    if (memberIds.includes(id)) {
      setMemberIds(memberIds.filter((m) => m !== id));
    } else {
      setMemberIds([...memberIds, id]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('請填寫專案名稱');
      return;
    }

    onSave({
      code: code.trim(),
      name: name.trim(),
      category,
      stage,
      client: client.trim(),
      location: location.trim(),
      leadId: Number(leadId),
      memberIds,
      startDate,
      deadline,
      progress: Number(progress),
      color,
      description: description.trim()
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl my-8">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                {project ? '編輯建築專案資料' : '新增建築專案'}
              </h3>
              <p className="text-xs text-slate-400">設定專案編號、業主、階段與參與建築師</p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto scrollbar-thin">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">專案代碼 *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ZB-2026-A"
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">專案名稱 *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：竹北光明段精品住宅新建工程"
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">建築類型</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              >
                <option value="住宅新建">住宅新建</option>
                <option value="商業辦公">商業辦公</option>
                <option value="公共工程">公共工程</option>
                <option value="景觀規劃">景觀規劃</option>
                <option value="室內裝修">室內裝修</option>
                <option value="都更危老">都更危老</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">目前進度階段</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              >
                <option value="概念方案">概念方案 (Concept)</option>
                <option value="執照請領">執照請領 (Permit)</option>
                <option value="細部設計">細部設計 (Detail Design)</option>
                <option value="施工監造">施工監造 (CA)</option>
                <option value="完工結案">完工結案 (Closeout)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">業主名稱</label>
              <input
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="例如：豐邑建設股份有限公司"
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">基地位置</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="例如：新竹縣竹北市光明六路"
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">專案負責主持/建築師</label>
              <select
                value={leadId}
                onChange={(e) => setLeadId(Number(e.target.value))}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.title})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">代表顏色</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-10 h-8 rounded bg-transparent cursor-pointer border border-slate-700"
                />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="flex-1 bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Members Multi-select */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">參與專案團隊成員</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              {employees.map((emp) => {
                const isSelected = memberIds.includes(emp.id);
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => toggleMember(emp.id)}
                    className={`flex items-center gap-2 p-2 rounded-lg text-xs transition border text-left ${
                      isSelected
                        ? 'bg-amber-500/20 text-amber-200 border-amber-500/50'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <img src={emp.avatar} alt={emp.name} className="w-5 h-5 rounded-full object-cover" />
                    <span className="truncate">{emp.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">專案起始日</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">預定完工日</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                推進進度 ({progress}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full mt-2 accent-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">專案規模與說明</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="說明樓層規模、結構形式、總樓地板面積、特殊指標要求..."
              className="w-full bg-slate-950 text-slate-200 text-xs p-3 rounded-xl border border-slate-800 leading-relaxed"
            />
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            {project ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`確定要刪除專案「${project.name}」嗎？`)) {
                    onDelete(project.id);
                  }
                }}
                className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 px-3 py-2 rounded-xl transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>刪除專案</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg transition"
              >
                {project ? '儲存變更' : '建立專案'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

import React from 'react';
import { Employee, ToastMessage } from '../types';
import { Building2, UserCheck, ShieldCheck, Clock, Calendar, CheckSquare, Coffee, FileSpreadsheet, Users, FileText, ChevronDown, CalendarCheck, Kanban } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface HeaderProps {
  employees: Employee[];
  currentEmployee: Employee;
  onSwitchEmployee: (emp: Employee) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  pendingCount: number;
  openOrderCount: number;
  urgentTaskCount?: number;
  timeInfo: {
    rocYear: number;
    solarYear: number;
    month: number;
    day: number;
    dayOfWeek: string;
    timeStr: string;
  };
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  employees,
  currentEmployee,
  onSwitchEmployee,
  activeTab,
  onTabChange,
  pendingCount,
  openOrderCount,
  urgentTaskCount = 0,
  timeInfo
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);

  const tabs = [
    { id: 'attendance', label: '出勤打卡', icon: Clock, count: 0 },
    { id: 'kanban', label: '專案看板', icon: Kanban, count: urgentTaskCount, highlight: urgentTaskCount > 0 },
    { id: 'calendar', label: '事務所行事曆', icon: CalendarCheck, count: 0 },
    { id: 'leave', label: '請假管理', icon: Calendar, count: 0 },
    { id: 'overtime', label: '加班統計', icon: FileText, count: 0 },
    { id: 'approval', label: '主管簽核', icon: CheckSquare, count: pendingCount, highlight: true },
    { id: 'roulette', label: '美食轉盤與團購', icon: Coffee, count: openOrderCount },
    { id: 'report', label: '考勤月報與匯出', icon: FileSpreadsheet, count: 0 },
    { id: 'directory', label: '通訊錄', icon: Users, count: 0 }
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 shadow-md sticky top-0 z-40">
      {/* Top utility bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Brand & Office Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-inner text-white font-bold">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg tracking-wide text-slate-100 flex items-center gap-1.5 font-sans">
                楊士騰建築師事務所
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
                YANG ARCHITECTS
              </span>
            </div>
            <p className="text-xs text-slate-400">出勤、請假、加班與點餐管理系統</p>
          </div>
        </div>

        {/* Dynamic Digital Clock */}
        <div className="flex items-center gap-4 bg-slate-950/80 px-4 py-2 rounded-xl border border-slate-800 shadow-inner">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="font-mono text-lg font-bold tracking-widest text-amber-400">
              {timeInfo.timeStr}
            </span>
          </div>
          <div className="h-4 w-px bg-slate-700 hidden sm:block"></div>
          <div className="text-xs text-slate-300 font-medium hidden sm:flex items-center gap-2">
            <span>民國 {timeInfo.rocYear} 年 ({timeInfo.solarYear})</span>
            <span>{timeInfo.month}月{timeInfo.day}日</span>
            <span className="text-amber-400 font-semibold">{timeInfo.dayOfWeek}</span>
          </div>
        </div>

        {/* Identity Switcher */}
        <div className="relative">
          <button
            id="identity-switcher-btn"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2.5 bg-slate-800 hover:bg-slate-700 text-white px-3.5 py-1.5 rounded-lg border border-slate-700 transition shadow-sm text-left"
            title="切換模擬登入身份"
          >
            <img
              src={currentEmployee.avatar}
              alt={currentEmployee.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-amber-500/50"
            />
            <div className="text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-100">{currentEmployee.name}</span>
                {currentEmployee.role === 'supervisor' ? (
                  <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] px-1.5 py-0.2 rounded font-medium flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3" /> 主持人
                  </span>
                ) : (
                  <span className="bg-slate-700 text-slate-300 text-[10px] px-1.5 py-0.2 rounded">
                    {currentEmployee.title}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-slate-400">點擊切換 6 位同仁視角</span>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 ml-1" />
          </button>

          {/* Switcher Dropdown */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-slate-800 rounded-xl shadow-2xl border border-slate-700 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1.5 border-b border-slate-700 mb-1">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  切換同仁身分 (模擬權限)
                </p>
              </div>
              {employees.map((emp) => {
                const isSelected = emp.id === currentEmployee.id;
                return (
                  <button
                    key={emp.id}
                    id={`switch-to-emp-${emp.id}`}
                    onClick={() => {
                      onSwitchEmployee(emp);
                      setIsDropdownOpen(false);
                      soundManager.playClick();
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center gap-3 transition ${
                      isSelected
                        ? 'bg-amber-500/20 text-amber-200 border-l-4 border-amber-500'
                        : 'hover:bg-slate-700/60 text-slate-200'
                    }`}
                  >
                    <img
                      src={emp.avatar}
                      alt={emp.name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-600"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm text-slate-100 truncate">{emp.name}</span>
                        {emp.role === 'supervisor' && (
                          <span className="text-[10px] bg-amber-600 text-white px-1.5 py-0.5 rounded font-mono">
                            主管
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {emp.title} · 分機 {emp.ext}
                      </div>
                    </div>
                    {isSelected && <UserCheck className="w-4 h-4 text-amber-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="bg-slate-950/60 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 overflow-x-auto py-2 scrollbar-none">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => {
                    onTabChange(tab.id);
                    soundManager.playClick();
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs md:text-sm font-medium transition whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-md font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-slate-900 text-amber-300'
                          : tab.highlight
                          ? 'bg-red-500 text-white animate-pulse'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};

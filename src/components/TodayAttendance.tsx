import React, { useState } from 'react';
import { Employee, AttendanceRecord, AttendanceStatus, ToastMessage, GoogleCalendarEvent } from '../types';
import { Clock, Users, UserCheck, CalendarOff, FileCheck2, Phone, Sparkles, Check, AlertCircle, CalendarCheck, ArrowRight, MapPin, HardHat, Landmark } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { SAMPLE_OFFICE_EVENTS } from '../services/googleCalendar';

interface TodayAttendanceProps {
  employees: Employee[];
  currentEmployee: Employee;
  attendanceRecords: AttendanceRecord[];
  pendingCount: number;
  onClockIn: (empId: number, simulatedTime?: string) => void;
  onClockOut: (empId: number, simulatedTime?: string) => void;
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
  onNavigateTab?: (tab: string) => void;
  timeInfo: {
    rocYear: number;
    solarYear: number;
    month: number;
    day: number;
    dayOfWeek: string;
    timeStr: string;
  };
}

export const TodayAttendance: React.FC<TodayAttendanceProps> = ({
  employees,
  currentEmployee,
  attendanceRecords,
  pendingCount,
  onClockIn,
  onClockOut,
  onAddToast,
  onNavigateTab,
  timeInfo
}) => {
  const [selectedSimTime, setSelectedSimTime] = useState<string>('now');

  // Load calendar events
  const todayEvents: GoogleCalendarEvent[] = (() => {
    try {
      const saved = localStorage.getItem('yang_arch_calendar_events');
      const all: GoogleCalendarEvent[] = saved ? JSON.parse(saved) : SAMPLE_OFFICE_EVENTS;
      const today = new Date();
      return all.filter((e) => {
        const raw = e.start.dateTime || e.start.date;
        if (!raw) return false;
        const d = new Date(raw);
        return (
          d.getFullYear() === today.getFullYear() &&
          d.getMonth() === today.getMonth() &&
          d.getDate() === today.getDate()
        );
      });
    } catch {
      return SAMPLE_OFFICE_EVENTS.slice(0, 3);
    }
  })();

  // Stats calculation
  const totalStaff = employees.length; // 6
  const clockedInCount = attendanceRecords.filter(
    (r) => r.status === '已上班' || r.status === '遲到上班' || r.status === '已下班'
  ).length;
  const onLeaveCount = attendanceRecords.filter((r) => r.status === '請假中' || r.status === '出差中').length;

  const getStatusBadge = (status: AttendanceStatus, isLate?: boolean) => {
    switch (status) {
      case '已上班':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            已上班 (準時)
          </span>
        );
      case '遲到上班':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            遲到上班
          </span>
        );
      case '已下班':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Check className="w-3 h-3" />
            已下班
          </span>
        );
      case '請假中':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <CalendarOff className="w-3 h-3" />
            請假中
          </span>
        );
      case '出差中':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            出差/工地現勘
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
            尚未打卡
          </span>
        );
    }
  };

  const handlePunchIn = (emp: Employee) => {
    let customTime: string | undefined = undefined;
    if (selectedSimTime === 'early') customTime = '08:52:10';
    if (selectedSimTime === 'late') customTime = '09:22:45';

    onClockIn(emp.id, customTime);
  };

  const handlePunchOut = (emp: Employee) => {
    let customTime: string | undefined = undefined;
    if (selectedSimTime === 'ot') customTime = '20:30:00';

    onClockOut(emp.id, customTime);
  };

  return (
    <div className="space-y-6">
      {/* Office Operation Rules & Live Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white rounded-2xl p-6 shadow-xl border border-slate-700/80 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <Clock className="w-64 h-64 text-amber-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-medium mb-3">
              <Sparkles className="w-3.5 h-3.5" /> 營運規範：標準工作時間 09:00 - 18:00 (午休 12:00-13:00)
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-3 font-sans">
              今日出勤打卡與差勤儀表板
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl leading-relaxed">
              超過 09:00 AM 打卡即自動判定為遲到；18:00 PM 後自動計算加班時數。支援個別打卡與身分切換打卡防呆機制。
            </p>
          </div>

          {/* Quick Simulation tool */}
          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-700/60 flex flex-col gap-2 shrink-0">
            <span className="text-[11px] text-amber-300/90 font-medium">⚡ 演示輔助：打卡時間測試模擬</span>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedSimTime('now')}
                className={`text-xs px-2.5 py-1 rounded border transition ${
                  selectedSimTime === 'now'
                    ? 'bg-amber-500 text-slate-950 font-bold border-amber-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                即時系統時間 ({timeInfo.timeStr})
              </button>
              <button
                type="button"
                onClick={() => setSelectedSimTime('early')}
                className={`text-xs px-2.5 py-1 rounded border transition ${
                  selectedSimTime === 'early'
                    ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                準時 08:52
              </button>
              <button
                type="button"
                onClick={() => setSelectedSimTime('late')}
                className={`text-xs px-2.5 py-1 rounded border transition ${
                  selectedSimTime === 'late'
                    ? 'bg-rose-500 text-white font-bold border-rose-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                遲到 09:22
              </button>
              <button
                type="button"
                onClick={() => setSelectedSimTime('ot')}
                className={`text-xs px-2.5 py-1 rounded border transition ${
                  selectedSimTime === 'ot'
                    ? 'bg-purple-500 text-white font-bold border-purple-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                加班下班 20:30
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Stat Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">事務所總人數</span>
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 font-mono">{totalStaff}</span>
            <span className="text-xs text-slate-500">人 (固定編制)</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">主持建築師與 5 位專案團隊</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">今日已到勤上班</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-emerald-600 font-mono">{clockedInCount}</span>
            <span className="text-xs text-slate-500">/ {totalStaff} 人到勤</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${(clockedInCount / totalStaff) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">今日請假 / 出差</span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <CalendarOff className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-amber-600 font-mono">{onLeaveCount}</span>
            <span className="text-xs text-slate-500">人休假中</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">公假/特休/現勘已設代理人</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">待簽核單據總數</span>
            <div className="w-9 h-9 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
              <FileCheck2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-rose-600 font-mono">{pendingCount}</span>
            <span className="text-xs text-slate-500">筆請假/加班待覆</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">主持建築師簽核中心處理</p>
        </div>
      </div>

      {/* Today's Google Calendar Agenda Highlight Strip */}
      <div className="bg-white rounded-2xl p-5 border border-amber-200/90 shadow-sm bg-gradient-to-r from-amber-50/40 via-white to-amber-50/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500 text-slate-950">
              <CalendarCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>今日事務所 Google 行程動態</span>
                <span className="text-xs font-normal text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full font-mono font-bold">
                  {todayEvents.length} 項
                </span>
              </h3>
            </div>
          </div>

          {onNavigateTab && (
            <button
              id="btn-goto-calendar-from-today"
              onClick={() => {
                onNavigateTab('calendar');
                soundManager.playClick();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 transition cursor-pointer self-start sm:self-auto"
            >
              <span>查看完整行事曆與會勘排程</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {todayEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
            {todayEvents.slice(0, 3).map((evt) => {
              const s = evt.start.dateTime ? new Date(evt.start.dateTime) : null;
              const e = evt.end.dateTime ? new Date(evt.end.dateTime) : null;
              const timeStr = s
                ? `${s.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false })} ~ ${
                    e ? e.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false }) : ''
                  }`
                : '全天行程';

              return (
                <div
                  key={evt.id}
                  className="bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-slate-200/80 shadow-xs hover:border-amber-400 transition text-xs"
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="font-mono text-amber-700 font-bold text-[11px] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-600" />
                      {timeStr}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
                      {evt.category === 'inspection'
                        ? '工務會勘'
                        : evt.category === 'review'
                        ? '都審審查'
                        : evt.category === 'deadline'
                        ? '出圖期限'
                        : '業主會議'}
                    </span>
                  </div>

                  <h5 className="font-bold text-slate-900 line-clamp-1 mb-1">{evt.summary}</h5>

                  {evt.location && (
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 line-clamp-1">
                      <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                      <span className="truncate">{evt.location}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-500 mt-2">今日目前無排定外部會議或工地會勘。</p>
        )}
      </div>

      {/* 6 Member Punch Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span>同仁即時出勤打卡狀態</span>
            <span className="text-xs font-normal text-slate-500">
              (當前登入者：<strong className="text-slate-700">{currentEmployee.name}</strong>)
            </span>
          </h3>
          <span className="text-xs text-slate-500">
            09:00 前上班打卡為正常，09:00 後自動標記遲到
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {employees.map((emp) => {
            const record = attendanceRecords.find((r) => r.empId === emp.id);
            const status = record ? record.status : '未打卡';
            const clockInTime = record?.clockIn;
            const clockOutTime = record?.clockOut;
            const isCurrentActive = emp.id === currentEmployee.id;

            // Anti-tamper logic:
            // Can clock in if: status is '未打卡'
            const canClockIn = status === '未打卡';
            // Can clock out if: status is '已上班' or '遲到上班'
            const canClockOut = status === '已上班' || status === '遲到上班';

            return (
              <div
                key={emp.id}
                id={`attendance-card-${emp.id}`}
                className={`bg-white rounded-xl border p-5 transition relative flex flex-col justify-between ${
                  isCurrentActive
                    ? 'border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                    : 'border-slate-200 shadow-sm hover:shadow'
                }`}
              >
                {isCurrentActive && (
                  <div className="absolute -top-2.5 right-4 bg-amber-500 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded-full shadow">
                    當前操作者
                  </div>
                )}

                <div>
                  {/* Top Header: Avatar & Info */}
                  <div className="flex items-start gap-3.5 mb-4">
                    <img
                      src={emp.avatar}
                      alt={emp.name}
                      className="w-13 h-13 rounded-xl object-cover border border-slate-200 shadow-sm shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="font-bold text-slate-900 text-base flex items-center gap-1.5 truncate">
                          {emp.name}
                          {emp.role === 'supervisor' && (
                            <span className="text-[10px] bg-slate-900 text-amber-300 px-1.5 py-0.2 rounded font-mono">
                              主持
                            </span>
                          )}
                        </h4>
                        <div>{getStatusBadge(status, record?.isLate)}</div>
                      </div>
                      <p className="text-xs text-slate-600 font-medium">{emp.title} · {emp.dept}</p>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                        <span className="flex items-center gap-0.5">
                          <Phone className="w-3 h-3 text-slate-400" /> 分機 {emp.ext}
                        </span>
                        <span>{emp.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Punch time details */}
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 space-y-2 mb-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" /> 上班時間：
                      </span>
                      <span className="font-mono font-semibold text-slate-800">
                        {clockInTime ? (
                          <span className={record?.isLate ? 'text-rose-600' : 'text-emerald-700'}>
                            {clockInTime} {record?.isLate && `(遲到 ${record.lateMinutes} 分)`}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-normal">--:--:--</span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-blue-600" /> 下班時間：
                      </span>
                      <span className="font-mono font-semibold text-slate-800">
                        {clockOutTime ? (
                          <span className="text-blue-700">{clockOutTime}</span>
                        ) : (
                          <span className="text-slate-400 font-normal">--:--:--</span>
                        )}
                      </span>
                    </div>

                    {record?.note && (
                      <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 italic">
                        備註：{record.note}
                      </div>
                    )}
                  </div>
                </div>

                {/* Punch Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <button
                    id={`btn-clockin-${emp.id}`}
                    disabled={!canClockIn}
                    onClick={() => handlePunchIn(emp)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      canClockIn
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer active:scale-95'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    上班打卡
                  </button>

                  <button
                    id={`btn-clockout-${emp.id}`}
                    disabled={!canClockOut}
                    onClick={() => handlePunchOut(emp)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      canClockOut
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm cursor-pointer active:scale-95'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    下班打卡
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

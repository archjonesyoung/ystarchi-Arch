import React, { useState } from 'react';
import { Employee, AttendanceRecord, AttendanceStatus, ToastMessage, GoogleCalendarEvent } from '../types';
import {
  Clock,
  Users,
  UserCheck,
  CalendarOff,
  FileCheck2,
  Phone,
  Sparkles,
  Check,
  AlertCircle,
  CalendarCheck,
  ArrowRight,
  MapPin,
  RefreshCw,
  Plus,
  ExternalLink,
  LogIn,
  LogOut,
  X
} from 'lucide-react';
import { soundManager } from '../utils/audio';
import { SAMPLE_OFFICE_EVENTS, getGoogleCalendarWebAddUrl, isEventOnDate, formatEventTimeDisplay } from '../services/googleCalendar';
import { User } from 'firebase/auth';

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
    fullDateStr: string;
  };
  calendarEvents?: GoogleCalendarEvent[];
  isCalendarLoading?: boolean;
  googleUser?: User | null;
  lastCalendarSyncTime?: string;
  onSyncCalendar?: () => void;
  onGoogleLogin?: () => void;
  onGoogleLogout?: () => void;
  onCreateCalendarEvent?: (eventData: any) => Promise<any>;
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
  timeInfo,
  calendarEvents = [],
  isCalendarLoading = false,
  googleUser = null,
  lastCalendarSyncTime = '剛剛',
  onSyncCalendar,
  onGoogleLogin,
  onGoogleLogout,
  onCreateCalendarEvent
}) => {
  const [selectedSimTime, setSelectedSimTime] = useState<string>('now');

  // Quick Add Event Modal State
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickSummary, setQuickSummary] = useState('');
  const [quickDate, setQuickDate] = useState(timeInfo.fullDateStr || new Date().toISOString().split('T')[0]);
  const [quickStartTime, setQuickStartTime] = useState('10:00');
  const [quickEndTime, setQuickEndTime] = useState('11:30');
  const [quickLocation, setQuickLocation] = useState('事務所第一會議室');
  const [quickCategory, setQuickCategory] = useState<'meeting' | 'inspection' | 'review' | 'deadline' | 'internal'>('meeting');
  const [quickSelectedEmails, setQuickSelectedEmails] = useState<string[]>([currentEmployee.email]);
  const [isSubmittingEvent, setIsSubmittingEvent] = useState(false);

  // Filter Today's and Upcoming Calendar Events
  const allEvents = calendarEvents.length > 0 ? calendarEvents : SAMPLE_OFFICE_EVENTS;
  const today = new Date();
  
  // Use robust isEventOnDate
  const todayEvents: GoogleCalendarEvent[] = allEvents.filter((e) => isEventOnDate(e, today));
  
  // Also get next upcoming events from allEvents if today has few/no events
  const upcomingEvents: GoogleCalendarEvent[] = allEvents
    .filter((e) => !isEventOnDate(e, today))
    .slice(0, 3);

  // Helper to get an employee's attendance record for TODAY
  const getEmpTodayRecord = (empId: number) => {
    return attendanceRecords.find(
      (r) => r.empId === empId && (r.date === timeInfo.fullDateStr || r.id === `att-${empId}-today`)
    );
  };

  // Stats calculation (strictly based on the 6 staff members' today status)
  const totalStaff = employees.length; // 6
  const todayStaffStatuses = employees.map((emp) => {
    const rec = getEmpTodayRecord(emp.id);
    return {
      empId: emp.id,
      record: rec,
      status: rec ? rec.status : '未打卡'
    };
  });

  const clockedInCount = todayStaffStatuses.filter(
    ({ status }) => status === '已上班' || status === '遲到上班' || status === '已下班'
  ).length;
  const onLeaveCount = todayStaffStatuses.filter(
    ({ status }) => status === '請假中' || status === '出差中'
  ).length;

  const getStatusBadge = (status: AttendanceStatus, isLate?: boolean) => {
    switch (status) {
      case '已上班':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            已上班 (準時)
          </span>
        );
      case '遲到上班':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            遲到上班
          </span>
        );
      case '已下班':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Check className="w-3 h-3" />
            已下班
          </span>
        );
      case '請假中':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <CalendarOff className="w-3 h-3" />
            請假中
          </span>
        );
      case '出差中':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            出差/現場會勘
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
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

  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSummary.trim()) {
      onAddToast({
        type: 'warning',
        title: '請輸入行程主旨',
        message: '例如：【大安住宅案】第三次業主設計進度會議'
      });
      return;
    }

    setIsSubmittingEvent(true);
    try {
      const startDateTime = new Date(`${quickDate}T${quickStartTime}:00`).toISOString();
      const endDateTime = new Date(`${quickDate}T${quickEndTime}:00`).toISOString();

      if (onCreateCalendarEvent) {
        await onCreateCalendarEvent({
          summary: quickSummary.trim(),
          description: `建立人員：${currentEmployee.name} (${currentEmployee.title})\n類別：${
            quickCategory === 'inspection'
              ? '工務會勘'
              : quickCategory === 'review'
              ? '都審審查'
              : quickCategory === 'deadline'
              ? '出圖期限'
              : quickCategory === 'internal'
              ? '內部評圖'
              : '業主會議'
          }`,
          location: quickLocation.trim(),
          startDateTime,
          endDateTime,
          attendeeEmails: quickSelectedEmails
        });
      }

      setIsQuickAddOpen(false);
      setQuickSummary('');
      setQuickLocation('事務所第一會議室');
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsSubmittingEvent(false);
    }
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
                className={`text-xs px-2.5 py-1 rounded border transition cursor-pointer ${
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
                className={`text-xs px-2.5 py-1 rounded border transition cursor-pointer ${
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
                className={`text-xs px-2.5 py-1 rounded border transition cursor-pointer ${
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
                className={`text-xs px-2.5 py-1 rounded border transition cursor-pointer ${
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
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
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
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500 text-slate-950 shadow-sm">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  今日事務所 Google 日曆行程動態
                </h3>
                <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full font-mono">
                  {todayEvents.length} 項排程
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                即時同步建築師公務、建照都審審查與工地會勘日程 (最後更新：{lastCalendarSyncTime})
              </p>
            </div>
          </div>

          {/* Actions & Connection controls */}
          <div className="flex flex-wrap items-center gap-2">
            {googleUser ? (
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="font-medium truncate max-w-[160px]">
                  {googleUser.email || googleUser.displayName || 'Google 日曆已連線'}
                </span>
                {onSyncCalendar && (
                  <button
                    onClick={() => {
                      onSyncCalendar();
                      soundManager.playClick();
                    }}
                    disabled={isCalendarLoading}
                    title="立即重新整理 Google 日曆"
                    className="p-1 hover:bg-emerald-100 rounded-md transition text-emerald-700 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCalendarLoading ? 'animate-spin' : ''}`} />
                  </button>
                )}
                {onGoogleLogout && (
                  <button
                    onClick={onGoogleLogout}
                    title="中斷 Google 連線"
                    className="p-1 hover:bg-emerald-100 rounded-md transition text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 hidden sm:inline">本機排程範本</span>
                {onGoogleLogin && (
                  <button
                    onClick={onGoogleLogin}
                    disabled={isCalendarLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:border-amber-400 transition shadow-xs cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-amber-600" />
                    <span>登入 Google 帳號同步</span>
                  </button>
                )}
              </div>
            )}

            {/* Quick Add Event Button */}
            <button
              onClick={() => {
                setIsQuickAddOpen(true);
                soundManager.playClick();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增行程</span>
            </button>

            {/* Go to full calendar */}
            {onNavigateTab && (
              <button
                id="btn-goto-calendar-from-today"
                onClick={() => {
                  onNavigateTab('calendar');
                  soundManager.playClick();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-xs cursor-pointer"
              >
                <span>完整行事曆</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {todayEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {todayEvents.map((evt) => {
              const s = evt.start.dateTime ? new Date(evt.start.dateTime) : null;
              const e = evt.end.dateTime ? new Date(evt.end.dateTime) : null;
              const timeStr = formatEventTimeDisplay(evt);

              const webAddUrl = s && e ? getGoogleCalendarWebAddUrl({
                summary: evt.summary,
                description: evt.description,
                location: evt.location,
                startDateTime: s.toISOString(),
                endDateTime: e.toISOString()
              }) : 'https://calendar.google.com';

              return (
                <div
                  key={evt.id}
                  className="bg-white/90 backdrop-blur-sm p-4 rounded-xl border border-slate-200 shadow-xs hover:border-amber-400 hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className="font-mono text-amber-700 font-bold text-xs flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        {timeStr}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                          evt.category === 'inspection'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : evt.category === 'review'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : evt.category === 'deadline'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : evt.category === 'internal'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {evt.category === 'inspection'
                          ? '工務會勘'
                          : evt.category === 'review'
                          ? '都審審查'
                          : evt.category === 'deadline'
                          ? '出圖期限'
                          : evt.category === 'internal'
                          ? '內部評圖'
                          : '業主會議'}
                      </span>
                    </div>

                    <h5 className="font-bold text-slate-900 text-sm line-clamp-2 mb-1.5">
                      {evt.summary}
                    </h5>

                    {evt.location && (
                      <div className="text-xs text-slate-600 flex items-center gap-1.5 mb-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="truncate">{evt.location}</span>
                      </div>
                    )}

                    {evt.description && (
                      <p className="text-[11px] text-slate-500 line-clamp-2 mb-2 bg-slate-50/80 p-2 rounded-lg border border-slate-100">
                        {evt.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1 text-slate-400">
                      <Users className="w-3 h-3 text-slate-400" />
                      <span>{evt.attendees && evt.attendees.length > 0 ? `${evt.attendees.length} 位參與同仁` : '全所同仁'}</span>
                    </div>

                    <a
                      href={evt.htmlLink || webAddUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-800 font-semibold cursor-pointer"
                    >
                      <span>Google 日曆</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 p-5 bg-white/80 rounded-xl border border-slate-200">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <div>
                <p className="text-sm font-bold text-slate-800 flex items-center justify-center sm:justify-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  {googleUser ? 'Google 日曆已成功連線，今日暫無排定外部行程' : '今日目前尚無排定外部會議或工地會勘'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  您可以隨時點擊「新增行程」預約會議，或查看下方 Google 日曆近期即將到來的公務日程。
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    setIsQuickAddOpen(true);
                    soundManager.playClick();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>新增今日行程</span>
                </button>
              </div>
            </div>

            {/* Upcoming events preview if any */}
            {upcomingEvents.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Google 日曆近期排程預覽：</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {upcomingEvents.map((evt) => {
                    const startRaw = evt.start.dateTime || evt.start.date || '';
                    const dateDisplay = startRaw ? new Date(startRaw).toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric', weekday: 'short' }) : '近期';
                    return (
                      <div key={evt.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 text-left hover:border-amber-300 transition">
                        <div className="flex items-center justify-between gap-1 text-[11px] font-mono text-slate-500 mb-1">
                          <span className="font-semibold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">{dateDisplay}</span>
                          <span>{formatEventTimeDisplay(evt)}</span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 line-clamp-1">{evt.summary}</p>
                        {evt.location && <p className="text-[10px] text-slate-500 truncate mt-0.5">{evt.location}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Add Event Modal */}
      {isQuickAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500 rounded-xl text-slate-950">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">快速新增事務所行程 (同步 Google 日曆)</h3>
                  <p className="text-xs text-slate-500">安排會議、工地會勘、都審審查或出圖期限</p>
                </div>
              </div>
              <button
                onClick={() => setIsQuickAddOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickAddSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  行程主題 / 專案名稱 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="例如：【大安住宅案】第三次業主設計方案簡報"
                  value={quickSummary}
                  onChange={(e) => setQuickSummary(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">行程類別</label>
                  <select
                    value={quickCategory}
                    onChange={(e) => setQuickCategory(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-800 text-xs bg-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="meeting">業主簡報 / 設計會議</option>
                    <option value="inspection">工務會勘 / 現場查驗</option>
                    <option value="review">都審 / 建照法令審查</option>
                    <option value="deadline">出圖期限 / 建照掛號</option>
                    <option value="internal">內部評圖 / 週會檢討</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">行程日期</label>
                  <input
                    type="date"
                    value={quickDate}
                    onChange={(e) => setQuickDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">開始時間</label>
                  <input
                    type="time"
                    value={quickStartTime}
                    onChange={(e) => setQuickStartTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-800 text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">結束時間</label>
                  <input
                    type="time"
                    value={quickEndTime}
                    onChange={(e) => setQuickEndTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-800 text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">地點 / 線上視訊連結</label>
                <input
                  type="text"
                  value={quickLocation}
                  onChange={(e) => setQuickLocation(e.target.value)}
                  placeholder="例如：事務所第一會議室 / 台北市都發局 602 會議室"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">參與同仁</label>
                <div className="grid grid-cols-3 gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  {employees.map((emp) => {
                    const isChecked = quickSelectedEmails.includes(emp.email);
                    return (
                      <label
                        key={emp.id}
                        className={`flex items-center gap-1.5 p-1.5 rounded-lg cursor-pointer transition select-none ${
                          isChecked ? 'bg-amber-100/70 text-amber-900 font-bold' : 'hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setQuickSelectedEmails((prev) => [...prev, emp.email]);
                            } else {
                              setQuickSelectedEmails((prev) => prev.filter((em) => em !== emp.email));
                            }
                          }}
                          className="rounded text-amber-600 focus:ring-amber-500 w-3.5 h-3.5"
                        />
                        <span className="text-[11px] truncate">{emp.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsQuickAddOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold transition cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEvent}
                  className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {isSubmittingEvent ? '同步儲存中...' : '確認建立並同步'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
            const record = getEmpTodayRecord(emp.id);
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
                      referrerPolicy="no-referrer"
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

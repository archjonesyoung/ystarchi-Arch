import React, { useState, useEffect } from 'react';
import { GoogleCalendarEvent, Employee, ToastMessage } from '../types';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Plus,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Compass,
  HardHat,
  Landmark,
  Building2,
  Search,
  Filter,
  Trash2,
  Sparkles,
  CalendarCheck,
  Video,
  LogOut,
  User as UserIcon,
  X,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import {
  fetchGoogleCalendarEvents,
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  SAMPLE_OFFICE_EVENTS,
  inferEventCategory
} from '../services/googleCalendar';
import {
  googleSignIn,
  logoutGoogle,
  initAuth,
  getAccessToken,
  getCachedUser
} from '../services/googleAuth';
import { User } from 'firebase/auth';
import { soundManager } from '../utils/audio';

interface OfficeCalendarProps {
  employees: Employee[];
  currentEmployee: Employee;
  events?: GoogleCalendarEvent[];
  googleUser?: User | null;
  isLoading?: boolean;
  lastSyncTime?: string;
  onSyncCalendar?: () => void;
  onGoogleLogin?: () => void;
  onGoogleLogout?: () => void;
  onCreateEvent?: (eventData: any) => Promise<any>;
  onDeleteEvent?: (eventId: string, summary?: string) => Promise<void>;
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const OfficeCalendar: React.FC<OfficeCalendarProps> = ({
  employees,
  currentEmployee,
  events: propEvents,
  googleUser: propGoogleUser,
  isLoading: propIsLoading,
  lastSyncTime: propLastSyncTime,
  onSyncCalendar: propOnSyncCalendar,
  onGoogleLogin: propOnGoogleLogin,
  onGoogleLogout: propOnGoogleLogout,
  onCreateEvent: propOnCreateEvent,
  onDeleteEvent: propOnDeleteEvent,
  onAddToast
}) => {
  // Auth state fallback if not provided via props
  const [localGoogleUser, setLocalGoogleUser] = useState<User | null>(getCachedUser());
  const [accessToken, setAccessToken] = useState<string | null>(getAccessToken());
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [localLastSyncTime, setLocalLastSyncTime] = useState<string>('剛剛');

  // Calendar events state fallback
  const [localEvents, setLocalEvents] = useState<GoogleCalendarEvent[]>(() => {
    const saved = localStorage.getItem('yang_arch_calendar_events');
    return saved ? JSON.parse(saved) : SAMPLE_OFFICE_EVENTS;
  });
  const [localIsLoading, setLocalIsLoading] = useState(false);

  const googleUser = propGoogleUser !== undefined ? propGoogleUser : localGoogleUser;
  const events = propEvents !== undefined ? propEvents : localEvents;
  const isLoading = propIsLoading !== undefined ? propIsLoading : localIsLoading;
  const lastSyncTime = propLastSyncTime !== undefined ? propLastSyncTime : localLastSyncTime;

  const [activeTab, setActiveTab] = useState<'today' | 'week' | 'all'>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedStaffFilter, setSelectedStaffFilter] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formSummary, setFormSummary] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formStartTime, setFormStartTime] = useState('10:00');
  const [formEndTime, setFormEndTime] = useState('11:30');
  const [formLocation, setFormLocation] = useState('事務所第一會議室');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState<'meeting' | 'inspection' | 'review' | 'deadline' | 'internal'>('meeting');
  const [selectedEmpEmails, setSelectedEmpEmails] = useState<string[]>([currentEmployee.email]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setLocalGoogleUser(user);
        setAccessToken(token);
        loadEventsFromGoogle(token);
      },
      () => {
        setLocalGoogleUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Save to local storage whenever events change
  useEffect(() => {
    localStorage.setItem('yang_arch_calendar_events', JSON.stringify(events));
  }, [events]);

  // Load events from Google
  const loadEventsFromGoogle = async (tokenOverride?: string) => {
    if (propOnSyncCalendar) {
      propOnSyncCalendar();
      return;
    }
    setLocalIsLoading(true);
    try {
      const fetched = await fetchGoogleCalendarEvents();
      if (fetched && fetched.length > 0) {
        setLocalEvents(fetched);
        setLocalLastSyncTime(new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }));
        onAddToast({
          type: 'success',
          title: '已同步 Google 日曆',
          message: `成功從 Google Calendar 載入 ${fetched.length} 筆最新行程。`
        });
      } else {
        setLocalLastSyncTime(new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }));
      }
    } catch (err: any) {
      console.warn('Sync Google Calendar note:', err.message);
    } finally {
      setLocalIsLoading(false);
    }
  };

  // Handle Google Sign In
  const handleGoogleLogin = async () => {
    if (propOnGoogleLogin) {
      propOnGoogleLogin();
      return;
    }
    setIsSigningIn(true);
    soundManager.playClick();
    try {
      const res = await googleSignIn();
      if (res) {
        setLocalGoogleUser(res.user);
        setAccessToken(res.accessToken);
        soundManager.playSuccessChime();
        onAddToast({
          type: 'success',
          title: 'Google 日曆授權成功',
          message: `歡迎 ${res.user.displayName || res.user.email}，已成功連線 Google Calendar。`
        });
        await loadEventsFromGoogle(res.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      onAddToast({
        type: 'error',
        title: '登入失敗或已取消',
        message: err.message || '請確認是否已授權日曆讀取權限。'
      });
    } finally {
      setIsSigningIn(false);
    }
  };

  // Handle Google Sign Out
  const handleGoogleLogout = async () => {
    if (propOnGoogleLogout) {
      propOnGoogleLogout();
      return;
    }
    soundManager.playClick();
    await logoutGoogle();
    setLocalGoogleUser(null);
    setAccessToken(null);
    onAddToast({
      type: 'info',
      title: '已登出 Google 帳號',
      message: '目前改為本機預覽模式。'
    });
  };

  // Handle Create Event
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSummary.trim()) {
      onAddToast({
        type: 'warning',
        title: '請填寫行程主題',
        message: '行程名稱不能為空。'
      });
      return;
    }

    setIsSubmitting(true);
    soundManager.playClick();

    const startDateTime = new Date(`${formDate}T${formStartTime}:00`).toISOString();
    const endDateTime = new Date(`${formDate}T${formEndTime}:00`).toISOString();

    if (propOnCreateEvent) {
      await propOnCreateEvent({
        summary: formSummary.trim(),
        description: formDescription.trim(),
        location: formLocation.trim(),
        startDateTime,
        endDateTime,
        attendeeEmails: selectedEmpEmails
      });
    } else {
      const newEvent: GoogleCalendarEvent = {
        id: `evt-${Date.now()}`,
        summary: formSummary.trim(),
        description: formDescription.trim(),
        location: formLocation.trim(),
        start: { dateTime: startDateTime, timeZone: 'Asia/Taipei' },
        end: { dateTime: endDateTime, timeZone: 'Asia/Taipei' },
        category: formCategory,
        creator: {
          displayName: currentEmployee.name,
          email: currentEmployee.email
        },
        attendees: selectedEmpEmails.map((email) => {
          const emp = employees.find((e) => e.email === email);
          return {
            email,
            displayName: emp ? `${emp.name} (${emp.title})` : email
          };
        })
      };

      if (accessToken) {
        try {
          const created = await createGoogleCalendarEvent({
            summary: newEvent.summary,
            description: newEvent.description,
            location: newEvent.location,
            startDateTime,
            endDateTime,
            attendeeEmails: selectedEmpEmails
          });
          setLocalEvents((prev) => [created, ...prev]);
          onAddToast({
            type: 'success',
            title: '已同步發布至 Google 日曆',
            message: `【${newEvent.summary}】已成功寫入事務所 Google 日曆並寄送邀請。`
          });
        } catch (err: any) {
          console.error('Create on Google failed, falling back to local:', err);
          setLocalEvents((prev) => [newEvent, ...prev]);
          onAddToast({
            type: 'warning',
            title: '本機已儲存 (Google API 回傳提醒)',
            message: err.message || '已儲存於系統行程表。'
          });
        }
      } else {
        setLocalEvents((prev) => [newEvent, ...prev]);
        onAddToast({
          type: 'success',
          title: '已新增事務所行程',
          message: `【${newEvent.summary}】已成功建立。`
        });
      }
    }

    soundManager.playSuccessChime();
    setIsSubmitting(false);
    setIsModalOpen(false);
    setFormSummary('');
    setFormDescription('');
  };

  // Handle Delete Event
  const handleDeleteEvent = async (eventId: string, summary: string) => {
    if (!window.confirm(`確定要刪除行程「${summary}」嗎？`)) return;
    soundManager.playClick();

    if (propOnDeleteEvent) {
      await propOnDeleteEvent(eventId, summary);
      return;
    }

    if (accessToken && !eventId.startsWith('evt-')) {
      try {
        await deleteGoogleCalendarEvent(eventId);
      } catch (err) {
        console.warn('Delete on Google failed:', err);
      }
    }

    setLocalEvents((prev) => prev.filter((e) => e.id !== eventId));
    onAddToast({
      type: 'info',
      title: '已移除行程',
      message: `已刪除【${summary}】。`
    });
  };

  // Format Helpers
  const parseEventDate = (evt: GoogleCalendarEvent): Date => {
    const raw = evt.start.dateTime || evt.start.date;
    return raw ? new Date(raw) : new Date();
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  };

  const isThisWeek = (date: Date) => {
    const now = new Date();
    const day = now.getDay() || 7; // 1 (Mon) - 7 (Sun)
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + 1);
    const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + 7, 23, 59, 59);
    return date >= monday && date <= sunday;
  };

  const formatTimeRange = (evt: GoogleCalendarEvent) => {
    if (!evt.start.dateTime) return '全天行程 (All Day)';
    const s = new Date(evt.start.dateTime);
    const e = evt.end.dateTime ? new Date(evt.end.dateTime) : null;
    const sStr = s.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
    const eStr = e ? e.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false }) : '';
    return eStr ? `${sStr} ~ ${eStr}` : sStr;
  };

  const formatDateDisplay = (date: Date) => {
    const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
    const month = date.getMonth() + 1;
    const d = date.getDate();
    const w = weekdays[date.getDay()];
    return `${month}月${d}日 (${w})`;
  };

  // Category Badges & Icons
  const renderCategoryBadge = (cat?: GoogleCalendarEvent['category']) => {
    switch (cat) {
      case 'inspection':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <HardHat className="w-3 h-3 text-amber-600" />
            工務會勘 / 查驗
          </span>
        );
      case 'review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-800 border border-purple-200">
            <Landmark className="w-3 h-3 text-purple-600" />
            都審 / 建照審查
          </span>
        );
      case 'deadline':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200">
            <AlertTriangle className="w-3 h-3 text-rose-600" />
            補正 / 出圖期限
          </span>
        );
      case 'internal':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
            <Building2 className="w-3 h-3 text-blue-600" />
            內部評圖 / 週會
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Users className="w-3 h-3 text-emerald-600" />
            業主簡報 / 會議
          </span>
        );
    }
  };

  // Filtered Events
  const filteredEvents = events.filter((evt) => {
    const date = parseEventDate(evt);

    // Tab filter
    if (activeTab === 'today' && !isToday(date)) return false;
    if (activeTab === 'week' && !isThisWeek(date)) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchText = `${evt.summary} ${evt.description || ''} ${evt.location || ''}`.toLowerCase();
      if (!matchText.includes(q)) return false;
    }

    // Category filter
    if (categoryFilter !== 'all' && evt.category !== categoryFilter) {
      return false;
    }

    // Staff filter
    if (selectedStaffFilter !== 'all') {
      const matchAttendee = evt.attendees?.some((a) => a.email === selectedStaffFilter);
      const matchCreator = evt.creator?.email === selectedStaffFilter;
      const matchSummary = evt.summary.includes(selectedStaffFilter) || (evt.description && evt.description.includes(selectedStaffFilter));
      if (!matchAttendee && !matchCreator && !matchSummary) return false;
    }

    return true;
  });

  // Today specific list
  const todayEvents = events.filter((evt) => isToday(parseEventDate(evt)));

  return (
    <div className="space-y-6">
      {/* Top Banner / Integration Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold mb-2">
            <CalendarCheck className="w-4 h-4 text-amber-400" />
            Google Calendar 事務所行程同步中樞
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            事務所行事曆與今日會勘行程
          </h2>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            即時彙整楊士騰建築師事務所今日與本週之【業主簡報】、【都審審查】、【工務會勘】與【建照出圖期限】，同仁打卡時即可迅速掌握今日行程動態。
          </p>
        </div>

        {/* Right Auth / Sync Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {googleUser ? (
            <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                {googleUser.photoURL ? (
                  <img
                    src={googleUser.photoURL}
                    alt={googleUser.displayName || 'Google User'}
                    className="w-8 h-8 rounded-full border border-amber-400/50"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                    {googleUser.email?.[0].toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    {googleUser.displayName || googleUser.email?.split('@')[0]}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    最後同步：{lastSyncTime}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  id="btn-refresh-calendar"
                  onClick={() => loadEventsFromGoogle()}
                  disabled={isLoading}
                  title="重新同步 Google 日曆"
                  className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 transition active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
                </button>
                <button
                  id="btn-logout-google"
                  onClick={handleGoogleLogout}
                  title="登出 Google 帳號"
                  className="p-2 rounded-lg bg-slate-700/60 hover:bg-rose-900/40 text-slate-400 hover:text-rose-300 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <button
              id="btn-google-signin-custom"
              onClick={handleGoogleLogin}
              disabled={isSigningIn}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white hover:bg-slate-50 text-slate-800 shadow-md transition flex items-center justify-center gap-2 cursor-pointer active:scale-95 border border-slate-200"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.98 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>{isSigningIn ? '連線中...' : '使用 Google 帳號同步日曆'}</span>
            </button>
          )}

          <button
            id="btn-open-create-event"
            onClick={() => {
              setIsModalOpen(true);
              soundManager.playClick();
            }}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>新增行程</span>
          </button>
        </div>
      </div>

      {/* Today's Agenda Highlight Hero Card */}
      <div className="bg-gradient-to-r from-amber-500/10 via-amber-50/50 to-white rounded-2xl p-5 sm:p-6 border border-amber-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 flex flex-col items-center justify-center font-bold shrink-0 shadow-md">
            <span className="text-[10px] uppercase tracking-wider font-mono leading-none">
              {new Date().toLocaleDateString('en-US', { month: 'short' })}
            </span>
            <span className="text-xl font-extrabold leading-none mt-1">{new Date().getDate()}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900 font-sans">
                今日事務所行程動態 ({formatDateDisplay(new Date())})
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold font-mono">
                {todayEvents.length} 項行程
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {todayEvents.length > 0
                ? `今日預排有 ${todayEvents.length} 場重要會議或會勘，外出同仁請留意交通時間與隨身圖紙。`
                : '今日目前無特定外部會議或公務會勘，全體同仁於所內進行專案設計與出圖。'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://calendar.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm transition flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            開啟 Google 日曆
          </a>
        </div>
      </div>

      {/* Filter & View Switcher Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => {
              setActiveTab('today');
              soundManager.playClick();
            }}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'today'
                ? 'bg-white text-slate-900 font-bold shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            今日行程 ({todayEvents.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('week');
              soundManager.playClick();
            }}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'week'
                ? 'bg-white text-slate-900 font-bold shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            本週行程
          </button>
          <button
            onClick={() => {
              setActiveTab('all');
              soundManager.playClick();
            }}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'all'
                ? 'bg-white text-slate-900 font-bold shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            所有行程 ({events.length})
          </button>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 text-xs focus:ring-amber-500"
            >
              <option value="all">所有類別</option>
              <option value="meeting">業主簡報 / 會議</option>
              <option value="inspection">工務會勘 / 查驗</option>
              <option value="review">都審 / 建照審查</option>
              <option value="deadline">補正 / 出圖期限</option>
              <option value="internal">內部評圖 / 週會</option>
            </select>
          </div>

          {/* Staff Filter */}
          <div className="flex items-center gap-1 text-xs">
            <UserIcon className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedStaffFilter}
              onChange={(e) => setSelectedStaffFilter(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 text-xs focus:ring-amber-500"
            >
              <option value="all">所有同仁</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.email}>
                  {emp.name} ({emp.title})
                </option>
              ))}
            </select>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
            <input
              type="text"
              placeholder="搜尋行程名稱、地點..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 w-44 sm:w-56 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Events List / Timeline */}
      {filteredEvents.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm">
          <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h4 className="text-base font-bold text-slate-700">目前沒有符合條件的行程</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            您可以使用上方「新增行程」按鈕登記新的會勘或會議，或切換至其他檢視分頁。
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((evt) => {
            const eventDate = parseEventDate(evt);
            const isEvtToday = isToday(eventDate);

            return (
              <div
                key={evt.id}
                className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md ${
                  isEvtToday
                    ? 'border-amber-400/80 ring-1 ring-amber-400/30'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="p-5">
                  {/* Date & Category Tag */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {renderCategoryBadge(evt.category)}
                    <span
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                        isEvtToday
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {formatDateDisplay(eventDate)}
                    </span>
                  </div>

                  {/* Title */}
                  <h4 className="text-base font-bold text-slate-900 leading-snug tracking-tight mb-2">
                    {evt.summary}
                  </h4>

                  {/* Time & Location */}
                  <div className="space-y-1.5 text-xs text-slate-600 mb-3">
                    <div className="flex items-center gap-2 font-mono">
                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{formatTimeRange(evt)}</span>
                    </div>

                    {evt.location && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span className="text-slate-700 line-clamp-1">{evt.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {evt.description && (
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs text-slate-600 mb-3 whitespace-pre-line leading-relaxed">
                      {evt.description}
                    </div>
                  )}

                  {/* Attendees */}
                  {evt.attendees && evt.attendees.length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-500 block mb-1">
                        出席 / 參與同仁：
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {evt.attendees.map((att, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium border border-slate-200/60"
                          >
                            <UserIcon className="w-2.5 h-2.5 text-slate-400" />
                            {att.displayName || att.email.split('@')[0]}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <div className="px-5 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="text-[11px] text-slate-400">
                    主辦：{evt.creator?.displayName || evt.creator?.email || '事務所'}
                  </div>

                  <div className="flex items-center gap-1">
                    {evt.htmlLink && (
                      <a
                        href={evt.htmlLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-200/60 transition"
                        title="在 Google 日曆中開啟"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => handleDeleteEvent(evt.id, evt.summary)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="刪除此行程"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base">新增事務所行程 (同步 Google 日曆)</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateEvent} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  行程主題 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  placeholder="如：【大安住宅】第三次業主簡報、連續壁現場查驗..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-sm text-slate-900 font-medium focus:ring-amber-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    行程類別 <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) =>
                      setFormCategory(
                        e.target.value as 'meeting' | 'inspection' | 'review' | 'deadline' | 'internal'
                      )
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-amber-500"
                  >
                    <option value="meeting">業主簡報 / 設計會議 (Meeting)</option>
                    <option value="inspection">工務會勘 / 施工查驗 (Inspection)</option>
                    <option value="review">都審 / 建照法令審查 (Review)</option>
                    <option value="deadline">出圖期限 / 建照補正掛號 (Deadline)</option>
                    <option value="internal">內部評圖 / 週會檢討 (Internal)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    活動日期 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 font-mono focus:ring-amber-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">開始時間</label>
                  <input
                    type="time"
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 font-mono focus:ring-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">結束時間</label>
                  <input
                    type="time"
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 font-mono focus:ring-amber-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">地點 / 線上會議連結</label>
                <input
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="如：事務所第一會議室 / 大安區工地現場 / Google Meet"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">參與同仁 (通知名單)</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 max-h-36 overflow-y-auto">
                  {employees.map((emp) => {
                    const isChecked = selectedEmpEmails.includes(emp.email);
                    return (
                      <label
                        key={emp.id}
                        className={`flex items-center gap-2 p-1.5 rounded-lg border text-xs cursor-pointer transition ${
                          isChecked
                            ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedEmpEmails((prev) => [...prev, emp.email]);
                            } else {
                              setSelectedEmpEmails((prev) => prev.filter((em) => em !== emp.email));
                            }
                          }}
                          className="rounded text-amber-600 focus:ring-amber-500"
                        />
                        <span className="truncate">{emp.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  詳細說明備註 (準備圖說、模型尺度、攜帶儀器等)
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="如：報告重點為外牆鋁包板細部收頭；準備 1:50 實體模型、材料板樣品..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-amber-500"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>儲存中...</span>
                  ) : (
                    <>
                      <CalendarCheck className="w-4 h-4" />
                      <span>儲存並同步日曆</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

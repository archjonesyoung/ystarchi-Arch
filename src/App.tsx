import React, { useState, useEffect, useCallback } from 'react';
import {
  Employee,
  AttendanceRecord,
  LeaveRequest,
  OvertimeRequest,
  RestaurantOption,
  GroupOrderItem,
  ToastMessage,
  GoogleCalendarEvent,
  Project,
  KanbanTask,
  KanbanColumnId
} from './types';
import {
  EMPLOYEES,
  INITIAL_RESTAURANTS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_OVERTIME_REQUESTS,
  INITIAL_GROUP_ORDER,
  INITIAL_PROJECTS,
  INITIAL_KANBAN_TASKS,
  getHistoricalAttendanceRecords
} from './data/initialData';
import {
  fetchGoogleCalendarEvents,
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  SAMPLE_OFFICE_EVENTS
} from './services/googleCalendar';
import {
  googleSignIn,
  logoutGoogle,
  initAuth,
  getCachedUser
} from './services/googleAuth';
import { User } from 'firebase/auth';
import { formatTaiwanDate } from './utils/formatters';
import { soundManager } from './utils/audio';

import { Header } from './components/Header';
import { ToastContainer } from './components/Toast';
import { TodayAttendance } from './components/TodayAttendance';
import { LeaveManagement } from './components/LeaveManagement';
import { OvertimeManagement } from './components/OvertimeManagement';
import { SupervisorApprovalCenter } from './components/SupervisorApprovalCenter';
import { FoodRouletteAndGroupOrder } from './components/FoodRouletteAndGroupOrder';
import { AttendanceReportsAndExport } from './components/AttendanceReportsAndExport';
import { StaffDirectory } from './components/StaffDirectory';
import { OfficeCalendar } from './components/OfficeCalendar';
import { ProjectKanban } from './components/ProjectKanban';

export default function App() {
  // Navigation active tab
  const [activeTab, setActiveTab] = useState<string>('attendance');

  // Active simulated member (default: 楊士騰 Principal Architect)
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('yang_arch_employees');
    return saved ? JSON.parse(saved) : EMPLOYEES;
  });

  const [currentEmployee, setCurrentEmployee] = useState<Employee>(() => {
    return employees[0] || EMPLOYEES[0];
  });

  // Dynamic Live Clock
  const [now, setNow] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeInfo = formatTaiwanDate(now);

  // Attendance Records
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('yang_arch_attendance');
    return saved ? JSON.parse(saved) : getHistoricalAttendanceRecords();
  });

  // Leave Requests
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() => {
    const saved = localStorage.getItem('yang_arch_leaves');
    return saved ? JSON.parse(saved) : INITIAL_LEAVE_REQUESTS;
  });

  // Overtime Requests
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>(() => {
    const saved = localStorage.getItem('yang_arch_overtimes');
    return saved ? JSON.parse(saved) : INITIAL_OVERTIME_REQUESTS;
  });

  // Restaurants & Group Orders
  const [restaurants, setRestaurants] = useState<RestaurantOption[]>(() => {
    const saved = localStorage.getItem('yang_arch_restaurants');
    return saved ? JSON.parse(saved) : INITIAL_RESTAURANTS;
  });

  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantOption>(() => {
    return restaurants[0];
  });

  const [groupOrders, setGroupOrders] = useState<GroupOrderItem[]>(() => {
    const saved = localStorage.getItem('yang_arch_group_orders');
    return saved ? JSON.parse(saved) : INITIAL_GROUP_ORDER;
  });

  // Architectural Projects & Kanban Tasks
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('yang_arch_projects');
    return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
  });

  const [kanbanTasks, setKanbanTasks] = useState<KanbanTask[]>(() => {
    const saved = localStorage.getItem('yang_arch_kanban_tasks');
    return saved ? JSON.parse(saved) : INITIAL_KANBAN_TASKS;
  });

  // Toast notification system
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const newToast: ToastMessage = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('yang_arch_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('yang_arch_attendance', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  useEffect(() => {
    localStorage.setItem('yang_arch_leaves', JSON.stringify(leaveRequests));
  }, [leaveRequests]);

  useEffect(() => {
    localStorage.setItem('yang_arch_overtimes', JSON.stringify(overtimeRequests));
  }, [overtimeRequests]);

  useEffect(() => {
    localStorage.setItem('yang_arch_restaurants', JSON.stringify(restaurants));
  }, [restaurants]);

  useEffect(() => {
    localStorage.setItem('yang_arch_group_orders', JSON.stringify(groupOrders));
  }, [groupOrders]);

  useEffect(() => {
    localStorage.setItem('yang_arch_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('yang_arch_kanban_tasks', JSON.stringify(kanbanTasks));
  }, [kanbanTasks]);

  // Google Calendar Integration State
  const [googleUser, setGoogleUser] = useState<User | null>(getCachedUser());
  const [isCalendarLoading, setIsCalendarLoading] = useState<boolean>(false);
  const [lastCalendarSyncTime, setLastCalendarSyncTime] = useState<string>('剛剛');
  const [calendarEvents, setCalendarEvents] = useState<GoogleCalendarEvent[]>(() => {
    const saved = localStorage.getItem('yang_arch_calendar_events');
    return saved ? JSON.parse(saved) : SAMPLE_OFFICE_EVENTS;
  });

  useEffect(() => {
    localStorage.setItem('yang_arch_calendar_events', JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  // Sync Calendar from Google
  const handleSyncGoogleCalendar = useCallback(
    async (showToast: boolean = true) => {
      setIsCalendarLoading(true);
      try {
        const fetched = await fetchGoogleCalendarEvents();
        if (fetched) {
          setCalendarEvents(fetched);
          const timeNow = new Date().toLocaleTimeString('zh-TW', {
            hour: '2-digit',
            minute: '2-digit'
          });
          setLastCalendarSyncTime(timeNow);
          if (showToast) {
            addToast({
              type: 'success',
              title: 'Google 日曆同步成功',
              message: `已同步最新 ${fetched.length} 筆事務所排程動態。`
            });
          }
        }
      } catch (err: any) {
        console.warn('Sync Google Calendar note:', err.message);
        if (showToast) {
          addToast({
            type: 'warning',
            title: 'Google 日曆連線提示',
            message: err.message || '請確認是否已授權 Google 日曆存取權限。'
          });
        }
      } finally {
        setIsCalendarLoading(false);
      }
    },
    [addToast]
  );

  // Initialize Firebase Auth listener and auto-sync on load
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        if (user || token) {
          handleSyncGoogleCalendar(false);
        }
      },
      () => {
        setGoogleUser(null);
      }
    );
    return () => unsubscribe();
  }, [handleSyncGoogleCalendar]);

  const handleGoogleLogin = async () => {
    setIsCalendarLoading(true);
    soundManager.playClick();
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        soundManager.playSuccessChime();
        addToast({
          type: 'success',
          title: 'Google 日曆連線成功',
          message: `已成功連結 Google 帳號 (${res.user.email || res.user.displayName})，已啟動即時雙向排程同步！`
        });
        await handleSyncGoogleCalendar(true);
      }
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      addToast({
        type: 'error',
        title: '登入授權失敗或取消',
        message: err.message || '請確認是否同意 Google 日曆讀寫授權。'
      });
    } finally {
      setIsCalendarLoading(false);
    }
  };

  const handleGoogleLogout = async () => {
    soundManager.playClick();
    await logoutGoogle();
    setGoogleUser(null);
    setCalendarEvents(SAMPLE_OFFICE_EVENTS);
    addToast({
      type: 'info',
      title: '已中斷 Google 日曆連線',
      message: '系統已切換至本機範本模式。'
    });
  };

  const handleCreateCalendarEvent = async (eventData: {
    summary: string;
    description?: string;
    location?: string;
    startDateTime: string;
    endDateTime: string;
    attendeeEmails?: string[];
  }) => {
    setIsCalendarLoading(true);
    try {
      const created = await createGoogleCalendarEvent(eventData);
      setCalendarEvents((prev) => [created, ...prev]);
      soundManager.playSuccessChime();
      addToast({
        type: 'success',
        title: '已同步至 Google 日曆',
        message: `成功建立行程「${eventData.summary}」並同步至事務所行事曆。`
      });
      // Refresh list in background
      handleSyncGoogleCalendar(false);
      return created;
    } catch (err: any) {
      // Local fallback creation
      const localNew: GoogleCalendarEvent = {
        id: `evt-local-${Date.now()}`,
        summary: eventData.summary,
        description: eventData.description,
        location: eventData.location,
        start: { dateTime: eventData.startDateTime, timeZone: 'Asia/Taipei' },
        end: { dateTime: eventData.endDateTime, timeZone: 'Asia/Taipei' },
        category: 'meeting',
        creator: { displayName: currentEmployee.name, email: currentEmployee.email },
        attendees: eventData.attendeeEmails?.map((em) => ({ email: em })) || []
      };
      setCalendarEvents((prev) => [localNew, ...prev]);
      addToast({
        type: 'info',
        title: '已儲存行程 (本機模式)',
        message: `行程「${eventData.summary}」已儲存，登入 Google 帳號即可直接上傳同步。`
      });
      return localNew;
    } finally {
      setIsCalendarLoading(false);
    }
  };

  const handleDeleteCalendarEvent = async (eventId: string, summary?: string) => {
    try {
      await deleteGoogleCalendarEvent(eventId);
      setCalendarEvents((prev) => prev.filter((e) => e.id !== eventId));
      addToast({
        type: 'info',
        title: '已刪除行程',
        message: `行程「${summary || '已選行程'}」已自日曆中移除。`
      });
    } catch {
      setCalendarEvents((prev) => prev.filter((e) => e.id !== eventId));
      addToast({
        type: 'info',
        title: '已移除行程 (本機)',
        message: `已於行事曆清單中移除。`
      });
    }
  };

  // Handle Switch Active User
  const handleSwitchEmployee = (emp: Employee) => {
    setCurrentEmployee(emp);
    addToast({
      type: 'info',
      title: '已切換模擬視角',
      message: `當前操作身份：【${emp.name}】(${emp.title} · ${emp.dept})`
    });
  };

  // Handle Update Single Employee
  const handleUpdateEmployee = (updatedEmp: Employee) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === updatedEmp.id ? updatedEmp : emp))
    );
    if (currentEmployee.id === updatedEmp.id) {
      setCurrentEmployee(updatedEmp);
    }
  };

  // Handle Add New Employee
  const handleAddEmployee = (newEmp: Employee) => {
    setEmployees((prev) => [...prev, newEmp]);
  };

  // Handle Reset Employees
  const handleResetEmployees = () => {
    setEmployees(EMPLOYEES);
    setCurrentEmployee(EMPLOYEES[0]);
  };

  // 1. Attendance: Clock In
  const handleClockIn = (empId: number, simulatedTime?: string) => {
    const emp = employees.find((e) => e.id === empId);
    if (!emp) return;

    const todayStr = timeInfo.fullDateStr;
    const punchTime = simulatedTime || timeInfo.timeStr;

    // Check if late (after 09:00:00)
    const [h, m, s] = punchTime.split(':').map(Number);
    const punchTotalSeconds = h * 3600 + m * 60 + (s || 0);
    const standardThresholdSeconds = 9 * 3600; // 09:00:00

    const isLate = punchTotalSeconds > standardThresholdSeconds;
    const lateMinutes = isLate ? Math.ceil((punchTotalSeconds - standardThresholdSeconds) / 60) : 0;
    const newStatus = isLate ? '遲到上班' : '已上班';

    const existingIndex = attendanceRecords.findIndex(
      (r) => r.empId === empId && (r.date === todayStr || r.id === `att-${empId}-today`)
    );

    const note = isLate
      ? `於 ${punchTime} 打卡，判定遲到 ${lateMinutes} 分鐘`
      : `於 ${punchTime} 準時打卡上班`;

    let updated: AttendanceRecord[];
    if (existingIndex >= 0) {
      updated = [...attendanceRecords];
      updated[existingIndex] = {
        ...updated[existingIndex],
        date: todayStr,
        clockIn: punchTime,
        status: newStatus,
        isLate,
        lateMinutes,
        note
      };
    } else {
      const newRec: AttendanceRecord = {
        id: `att-${empId}-${todayStr}`,
        empId,
        date: todayStr,
        clockIn: punchTime,
        clockOut: null,
        status: newStatus,
        workHours: 0,
        overtimeHours: 0,
        isLate,
        lateMinutes,
        note
      };
      updated = [newRec, ...attendanceRecords];
    }

    setAttendanceRecords(updated);
    soundManager.playSuccessChime();

    addToast({
      type: isLate ? 'warning' : 'success',
      title: isLate ? '⚠️ 遲到上班打卡成功' : '✅ 上班打卡成功！',
      message: `${emp.name} 已於 ${punchTime} 完成上班打卡。${
        isLate ? `超過 09:00，計入遲到 ${lateMinutes} 分鐘。` : '符合標準出勤時間！'
      }`
    });
  };

  // 2. Attendance: Clock Out
  const handleClockOut = (empId: number, simulatedTime?: string) => {
    const emp = employees.find((e) => e.id === empId);
    if (!emp) return;

    const todayStr = timeInfo.fullDateStr;
    const punchOutTime = simulatedTime || timeInfo.timeStr;

    const existingIndex = attendanceRecords.findIndex(
      (r) => r.empId === empId && (r.date === todayStr || r.id === `att-${empId}-today`)
    );

    if (existingIndex === -1) return;

    const currentRec = attendanceRecords[existingIndex];
    const clockIn = currentRec.clockIn || '09:00:00';

    // Calculate work hours
    const [inH, inM] = clockIn.split(':').map(Number);
    const [outH, outM] = punchOutTime.split(':').map(Number);
    const totalMins = outH * 60 + outM - (inH * 60 + inM);
    // Deduct 1 hr lunch if spanned
    const effectiveMins = Math.max(0, totalMins > 240 ? totalMins - 60 : totalMins);
    const workHours = Number((effectiveMins / 60).toFixed(1));

    // Overtime if after 18:00
    const outTotalMins = outH * 60 + outM;
    const stdOutMins = 18 * 60;
    const otMins = Math.max(0, outTotalMins - stdOutMins);
    const overtimeHours = Number((otMins / 60).toFixed(1));

    const updated = [...attendanceRecords];
    updated[existingIndex] = {
      ...currentRec,
      clockOut: punchOutTime,
      status: '已下班',
      workHours,
      overtimeHours,
      note: `${currentRec.note || ''} | 下班打卡：${punchOutTime} (總工時: ${workHours}h${
        overtimeHours > 0 ? `, 加班: ${overtimeHours}h` : ''
      })`
    };

    setAttendanceRecords(updated);
    soundManager.playSuccessChime();

    addToast({
      type: 'success',
      title: '👋 下班打卡成功！',
      message: `${emp.name} 已完成下班打卡。今日總工時：${workHours} 小時${
        overtimeHours > 0 ? ` (含加班 ${overtimeHours} 小時)` : ''
      }。辛苦了！`
    });
  };

  // 3. Leave Request Submit
  const handleSubmitLeave = (req: Omit<LeaveRequest, 'id' | 'status' | 'appliedAt'>) => {
    const id = `LR-${timeInfo.fullDateStr.replace(/-/g, '')}-${(leaveRequests.length + 1)
      .toString()
      .padStart(3, '0')}`;
    const newRequest: LeaveRequest = {
      ...req,
      id,
      status: '待審核',
      appliedAt: `${timeInfo.fullDateStr} ${timeInfo.timeStr.slice(0, 5)}`
    };

    setLeaveRequests([newRequest, ...leaveRequests]);
    soundManager.playSuccessChime();

    addToast({
      type: 'success',
      title: '請假單已提交審核',
      message: `單號【${id}】已送交主持建築師簽核中心。`
    });
  };

  // 4. Overtime Request Submit
  const handleSubmitOvertime = (req: Omit<OvertimeRequest, 'id' | 'status' | 'appliedAt'>) => {
    const id = `OT-${timeInfo.fullDateStr.replace(/-/g, '')}-${(overtimeRequests.length + 1)
      .toString()
      .padStart(3, '0')}`;
    const newRequest: OvertimeRequest = {
      ...req,
      id,
      status: '待審核',
      appliedAt: `${timeInfo.fullDateStr} ${timeInfo.timeStr.slice(0, 5)}`
    };

    setOvertimeRequests([newRequest, ...overtimeRequests]);
    soundManager.playSuccessChime();

    addToast({
      type: 'success',
      title: '加班單已提交審核',
      message: `單號【${id}】已送交主持建築師簽核中心。`
    });
  };

  // 5. Supervisor Approve/Reject Single Leave
  const handleApproveLeave = (id: string, comment: string, isApproved: boolean) => {
    const updatedLeaves = leaveRequests.map((l) => {
      if (l.id === id) {
        return {
          ...l,
          status: isApproved ? ('已核准' as const) : ('已駁回' as const),
          approverName: '楊士騰 (主持建築師)',
          approvalTime: `${timeInfo.fullDateStr} ${timeInfo.timeStr.slice(0, 5)}`,
          approvalComment: comment
        };
      }
      return l;
    });

    setLeaveRequests(updatedLeaves);

    // If approved and is annual leave, update employee quota
    if (isApproved) {
      const targetReq = leaveRequests.find((l) => l.id === id);
      if (targetReq && targetReq.leaveType === '特休') {
        setEmployees((prev) =>
          prev.map((emp) => {
            if (emp.id === targetReq.empId) {
              return {
                ...emp,
                annualLeaveUsed: emp.annualLeaveUsed + targetReq.hours
              };
            }
            return emp;
          })
        );
      }
    }

    addToast({
      type: isApproved ? 'success' : 'warning',
      title: isApproved ? '請假單已核准' : '請假單已駁回',
      message: `單號【${id}】已完成簽核批覆。`
    });
  };

  // 6. Supervisor Approve/Reject Single Overtime
  const handleApproveOvertime = (id: string, comment: string, isApproved: boolean) => {
    const updatedOT = overtimeRequests.map((o) => {
      if (o.id === id) {
        return {
          ...o,
          status: isApproved ? ('已核准' as const) : ('已駁回' as const),
          approverName: '楊士騰 (主持建築師)',
          approvalTime: `${timeInfo.fullDateStr} ${timeInfo.timeStr.slice(0, 5)}`,
          approvalComment: comment
        };
      }
      return o;
    });

    setOvertimeRequests(updatedOT);

    addToast({
      type: isApproved ? 'success' : 'warning',
      title: isApproved ? '加班單已核准' : '加班單已駁回',
      message: `單號【${id}】已完成簽核批覆。`
    });
  };

  // 7. Batch Approve All Pending
  const handleBatchApproveAll = () => {
    const timestamp = `${timeInfo.fullDateStr} ${timeInfo.timeStr.slice(0, 5)}`;
    const batchComment = '主持建築師一鍵批量簽核同意，請依序執行。';

    const updatedLeaves = leaveRequests.map((l) => {
      if (l.status === '待審核') {
        return {
          ...l,
          status: '已核准' as const,
          approverName: '楊士騰 (主持建築師)',
          approvalTime: timestamp,
          approvalComment: batchComment
        };
      }
      return l;
    });

    const updatedOT = overtimeRequests.map((o) => {
      if (o.status === '待審核') {
        return {
          ...o,
          status: '已核准' as const,
          approverName: '楊士騰 (主持建築師)',
          approvalTime: timestamp,
          approvalComment: batchComment
        };
      }
      return o;
    });

    setLeaveRequests(updatedLeaves);
    setOvertimeRequests(updatedOT);

    addToast({
      type: 'success',
      title: '🎉 一鍵批量核准成功！',
      message: '所有待簽核之請假與加班單據均已全數批覆完畢。'
    });
  };

  // Group Order handlers
  const handleAddOrderItem = (item: Omit<GroupOrderItem, 'id' | 'createdAt'>) => {
    const newItem: GroupOrderItem = {
      ...item,
      id: `ord-${Date.now()}`,
      createdAt: timeInfo.timeStr.slice(0, 5)
    };
    setGroupOrders([...groupOrders, newItem]);
  };

  const handleDeleteOrderItem = (id: string) => {
    setGroupOrders(groupOrders.filter((o) => o.id !== id));
    soundManager.playClick();
    addToast({
      type: 'info',
      title: '已移除餐點',
      message: '該筆餐點紀錄已從團購訂單中移除。'
    });
  };

  const handleClearOrderBoard = () => {
    setGroupOrders([]);
    soundManager.playClick();
    addToast({
      type: 'info',
      title: '已重置團購點餐板',
      message: '點餐登記板已清空，可重新發起新一輪團購。'
    });
  };

  const handleAddRestaurant = (rest: RestaurantOption) => {
    setRestaurants([rest, ...restaurants]);
  };

  // Project & Kanban Handlers
  const handleAddTask = (newTaskData: Omit<KanbanTask, 'id' | 'createdAt'>) => {
    const newTask: KanbanTask = {
      ...newTaskData,
      id: `TSK-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setKanbanTasks((prev) => [newTask, ...prev]);
  };

  const handleUpdateTask = (updatedTask: KanbanTask) => {
    setKanbanTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const handleDeleteTask = (taskId: string) => {
    setKanbanTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleMoveTaskStatus = (taskId: string, newStatus: KanbanColumnId) => {
    setKanbanTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: newStatus,
              completedAt: newStatus === 'done' ? new Date().toISOString().split('T')[0] : t.completedAt
            }
          : t
      )
    );
  };

  const handleAddProject = (newProjectData: Omit<Project, 'id'>) => {
    const newProject: Project = {
      ...newProjectData,
      id: `PRJ-${new Date().getFullYear()}-${Date.now().toString().slice(-3)}`
    };
    setProjects((prev) => [...prev, newProject]);
  };

  const handleUpdateProject = (updatedProject: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updatedProject.id ? updatedProject : p)));
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    setKanbanTasks((prev) => prev.filter((t) => t.projectId !== projectId));
  };

  // Calculate pending review count and urgent kanban task count
  const pendingCount =
    leaveRequests.filter((l) => l.status === '待審核').length +
    overtimeRequests.filter((o) => o.status === '待審核').length;

  const urgentTaskCount = kanbanTasks.filter(
    (t) => t.priority === 'urgent' && t.status !== 'done'
  ).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col selection:bg-amber-500 selection:text-white">
      {/* Toast notifications container */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Main Header */}
      <Header
        employees={employees}
        currentEmployee={currentEmployee}
        onSwitchEmployee={handleSwitchEmployee}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pendingCount={pendingCount}
        openOrderCount={groupOrders.length}
        urgentTaskCount={urgentTaskCount}
        timeInfo={timeInfo}
        onAddToast={addToast}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'attendance' && (
          <TodayAttendance
            employees={employees}
            currentEmployee={currentEmployee}
            attendanceRecords={attendanceRecords}
            pendingCount={pendingCount}
            onClockIn={handleClockIn}
            onClockOut={handleClockOut}
            onAddToast={addToast}
            onNavigateTab={setActiveTab}
            timeInfo={timeInfo}
            calendarEvents={calendarEvents}
            isCalendarLoading={isCalendarLoading}
            googleUser={googleUser}
            lastCalendarSyncTime={lastCalendarSyncTime}
            onSyncCalendar={() => handleSyncGoogleCalendar(true)}
            onGoogleLogin={handleGoogleLogin}
            onGoogleLogout={handleGoogleLogout}
            onCreateCalendarEvent={handleCreateCalendarEvent}
          />
        )}

        {activeTab === 'kanban' && (
          <ProjectKanban
            projects={projects}
            tasks={kanbanTasks}
            employees={employees}
            currentEmployee={currentEmployee}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onMoveTaskStatus={handleMoveTaskStatus}
            onAddProject={handleAddProject}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onAddToast={addToast}
          />
        )}

        {activeTab === 'calendar' && (
          <OfficeCalendar
            employees={employees}
            currentEmployee={currentEmployee}
            events={calendarEvents}
            googleUser={googleUser}
            isLoading={isCalendarLoading}
            lastSyncTime={lastCalendarSyncTime}
            onSyncCalendar={() => handleSyncGoogleCalendar(true)}
            onGoogleLogin={handleGoogleLogin}
            onGoogleLogout={handleGoogleLogout}
            onCreateEvent={handleCreateCalendarEvent}
            onDeleteEvent={handleDeleteCalendarEvent}
            onAddToast={addToast}
          />
        )}

        {activeTab === 'leave' && (
          <LeaveManagement
            employees={employees}
            currentEmployee={currentEmployee}
            leaveRequests={leaveRequests}
            onSubmitLeave={handleSubmitLeave}
            onAddToast={addToast}
          />
        )}

        {activeTab === 'overtime' && (
          <OvertimeManagement
            employees={employees}
            currentEmployee={currentEmployee}
            overtimeRequests={overtimeRequests}
            onSubmitOvertime={handleSubmitOvertime}
            onAddToast={addToast}
          />
        )}

        {activeTab === 'approval' && (
          <SupervisorApprovalCenter
            employees={employees}
            currentEmployee={currentEmployee}
            leaveRequests={leaveRequests}
            overtimeRequests={overtimeRequests}
            onApproveLeave={handleApproveLeave}
            onApproveOvertime={handleApproveOvertime}
            onBatchApproveAll={handleBatchApproveAll}
            onAddToast={addToast}
          />
        )}

        {activeTab === 'roulette' && (
          <FoodRouletteAndGroupOrder
            employees={employees}
            currentEmployee={currentEmployee}
            restaurants={restaurants}
            groupOrders={groupOrders}
            selectedRestaurant={selectedRestaurant}
            onSelectRestaurant={setSelectedRestaurant}
            onAddRestaurant={handleAddRestaurant}
            onAddOrderItem={handleAddOrderItem}
            onDeleteOrderItem={handleDeleteOrderItem}
            onClearOrderBoard={handleClearOrderBoard}
            onAddToast={addToast}
          />
        )}

        {activeTab === 'report' && (
          <AttendanceReportsAndExport
            employees={employees}
            attendanceRecords={attendanceRecords}
            leaveRequests={leaveRequests}
            overtimeRequests={overtimeRequests}
            onAddToast={addToast}
          />
        )}

        {activeTab === 'directory' && (
          <StaffDirectory
            employees={employees}
            attendanceRecords={attendanceRecords}
            onUpdateEmployee={handleUpdateEmployee}
            onAddEmployee={handleAddEmployee}
            onResetEmployees={handleResetEmployees}
            onAddToast={addToast}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-200">楊士騰建築師事務所</span>
            <span>· 綜合行政出勤與點餐管理系統</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span>標準工時 09:00 - 18:00</span>
            <span>· 46小時加班上限監控</span>
            <span>· Web Audio API 音效支援</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

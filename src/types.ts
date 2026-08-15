export type Role = 'supervisor' | 'staff';

export interface Employee {
  id: number;
  name: string;
  englishName: string;
  title: string;
  dept: string;
  avatar: string;
  email: string;
  phone: string;
  ext: string;
  role: Role;
  annualLeaveQuota: number; // in days
  annualLeaveUsed: number;  // in hours (8h = 1 day)
  personalLeaveUsed: number;// in hours
  sickLeaveUsed: number;    // in hours
  joinedDate: string;
  specialty: string;
}

export type AttendanceStatus = '未打卡' | '已上班' | '遲到上班' | '已下班' | '請假中' | '出差中';

export interface AttendanceRecord {
  id: string;
  empId: number;
  date: string; // YYYY-MM-DD
  clockIn: string | null; // HH:mm:ss
  clockOut: string | null; // HH:mm:ss
  status: AttendanceStatus;
  workHours: number;
  overtimeHours: number;
  isLate: boolean;
  lateMinutes: number;
  note?: string;
}

export type LeaveType = '特休' | '事假' | '病假' | '公假' | '婚假' | '喪假' | '生理假' | '產假/陪產假';

export type RequestStatus = '待審核' | '已核准' | '已駁回';

export interface LeaveRequest {
  id: string;
  empId: number;
  leaveType: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  hours: number;
  reason: string;
  status: RequestStatus;
  agentId: number;   // 職務代理人 ID
  appliedAt: string; // YYYY-MM-DD HH:mm
  approverName?: string;
  approvalTime?: string;
  approvalComment?: string;
}

export type OvertimeType = 'weekday' | 'weekend';
export type PayType = 'pay' | 'comp'; // 加班費 vs 補休

export interface OvertimeRequest {
  id: string;
  empId: number;
  date: string;         // YYYY-MM-DD
  startTime: string;    // HH:mm
  endTime: string;      // HH:mm
  hours: number;
  type: OvertimeType;
  payType: PayType;
  project: string;      // 建築專案名稱
  reason: string;
  status: RequestStatus;
  appliedAt: string;
  approverName?: string;
  approvalTime?: string;
  approvalComment?: string;
}

export interface GroupOrderItem {
  id: string;
  empId: number;
  itemName: string;
  price: number;
  note: string;
  createdAt: string;
}

export interface RestaurantOption {
  id: string;
  name: string;
  category: 'lunch' | 'teatime';
  tag: string;
  rating: number;
  avgPrice: string;
  recommended: string;
  phone?: string;
  isCustom?: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  htmlLink?: string;
  creator?: {
    email?: string;
    displayName?: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
    self?: boolean;
  }>;
  category?: 'meeting' | 'inspection' | 'review' | 'deadline' | 'internal' | 'other';
}

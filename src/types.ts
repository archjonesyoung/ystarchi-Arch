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

export type ProjectCategory = '住宅新建' | '商業辦公' | '公共工程' | '景觀規劃' | '室內裝修' | '都更危老';
export type ProjectStage = '概念方案' | '執照請領' | '細部設計' | '施工監造' | '完工結案';

export interface Project {
  id: string; // e.g. PRJ-2026-01
  name: string; // 專案名稱
  code: string; // 專案代碼
  category: ProjectCategory;
  stage: ProjectStage;
  client: string; // 業主名稱
  location: string; // 基地位置
  leadId: number; // 專案負責建築師/主管 ID
  memberIds: number[]; // 專案團隊成員 ID 清單
  startDate: string; // YYYY-MM-DD
  deadline: string; // YYYY-MM-DD
  progress: number; // 0 - 100
  color: string; // 專案代表色 (Hex/Tailwind class)
  description?: string;
}

export type KanbanColumnId = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';

export type KanbanPriority = 'urgent' | 'high' | 'medium' | 'low';

export type ArchitectureTaskStage = 
  | '方案設計'
  | '法規檢討'
  | '3D渲染/模型'
  | '結構機電整合'
  | '請照圖說'
  | '施工圖繪製'
  | '預算標單'
  | '現勘監造'
  | '業主簡報';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface KanbanTask {
  id: string; // e.g. TSK-101
  projectId: string; // 所屬專案 ID
  title: string;
  description: string;
  status: KanbanColumnId;
  priority: KanbanPriority;
  stageTag: ArchitectureTaskStage;
  assigneeId: number; // 負責同仁 ID
  startDate?: string;
  dueDate: string; // YYYY-MM-DD
  estimatedHours: number;
  spentHours: number;
  subtasks: SubTask[];
  createdAt: string;
  completedAt?: string;
}


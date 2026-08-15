import { Employee, AttendanceRecord, LeaveRequest, OvertimeRequest, GroupOrderItem, RestaurantOption } from '../types';

// Format current live time
export function formatTaiwanDate(date: Date = new Date()): {
  rocYear: number;
  solarYear: number;
  month: number;
  day: number;
  dayOfWeek: string;
  timeStr: string;
  fullDateStr: string;
} {
  const solarYear = date.getFullYear();
  const rocYear = solarYear - 1911;
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const dayOfWeek = days[date.getDay()];

  const pad = (n: number) => n.toString().padStart(2, '0');
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const timeStr = `${hours}:${minutes}:${seconds}`;
  const fullDateStr = `${solarYear}-${pad(month)}-${pad(day)}`;

  return {
    rocYear,
    solarYear,
    month,
    day,
    dayOfWeek,
    timeStr,
    fullDateStr
  };
}

// Calculate hours between two time strings (HH:mm)
export function calculateHours(startTime: string, endTime: string): number {
  if (!startTime || !endTime) return 0;
  const [sH, sM] = startTime.split(':').map(Number);
  const [eH, eM] = endTime.split(':').map(Number);
  
  const startMin = sH * 60 + sM;
  const endMin = eH * 60 + eM;
  
  if (endMin <= startMin) return 0;
  
  const diffMinutes = endMin - startMin;
  return Number((diffMinutes / 60).toFixed(1));
}

// Format LINE group order export text
export function formatLineOrderMessage(
  restaurant: RestaurantOption,
  orders: GroupOrderItem[],
  employees: Employee[],
  creatorName: string = '黃雅筑 (行政專員)'
): string {
  const today = new Date();
  const dateStr = `${today.getMonth() + 1}/${today.getDate()} (${['日','一','二','三','四','五','六'][today.getDay()]})`;
  
  const totalAmount = orders.reduce((sum, item) => sum + item.price, 0);
  const totalCount = orders.length;

  let text = `📐【楊士騰建築師事務所 🍽️ 美食團購訂單】\n`;
  text += `📅 日期：${dateStr}\n`;
  text += `📍 店家：${restaurant.name} (${restaurant.category === 'lunch' ? '午餐' : '下午茶'})\n`;
  if (restaurant.phone) text += `📞 電話：${restaurant.phone}\n`;
  text += `═══════════════════════════\n`;

  if (orders.length === 0) {
    text += `(尚無同仁登記餐點)\n`;
  } else {
    orders.forEach((order, idx) => {
      const emp = employees.find(e => e.id === order.empId);
      const empName = emp ? emp.name : `成員 #${order.empId}`;
      const noteStr = order.note ? ` (${order.note})` : '';
      text += `${idx + 1}. ${empName}：${order.itemName} $${order.price}${noteStr}\n`;
    });
  }

  text += `═══════════════════════════\n`;
  text += `📊 總份數：${totalCount} 份\n`;
  text += `💰 總金額：$${totalAmount.toLocaleString()} 元\n`;
  text += `📝 彙整人：${creatorName}\n`;
  text += `👉 請各同仁備妥零錢，餐點送達後將於大門櫃檯發放！`;

  return text;
}

// Generate CSV string for Attendance Monthly Report
export function generateMonthlyAttendanceCSV(
  employees: Employee[],
  attendanceRecords: AttendanceRecord[],
  leaveRequests: LeaveRequest[],
  overtimeRequests: OvertimeRequest[],
  monthStr: string = '2026-08'
): string {
  const headers = [
    '員工編號',
    '姓名',
    '職稱',
    '部門',
    '應出勤天數',
    '實際出勤天數',
    '遲到次數',
    '遲到總分鐘數',
    '特休時數',
    '事假時數',
    '病假時數',
    '公假/其他假時數',
    '核准平日加班時數',
    '核准假日加班時數',
    '本月累計加班總時數',
    '46小時上限達成率(%)',
    '特休剩餘天數'
  ];

  const rows = employees.map(emp => {
    const empAttendance = attendanceRecords.filter(
      r => r.empId === emp.id && r.date.startsWith(monthStr)
    );
    const actualAttendanceDays = empAttendance.filter(
      r => r.status === '已上班' || r.status === '已下班' || r.status === '遲到上班'
    ).length;
    const lateCount = empAttendance.filter(r => r.isLate).length;
    const totalLateMinutes = empAttendance.reduce((sum, r) => sum + (r.lateMinutes || 0), 0);

    const empApprovedLeaves = leaveRequests.filter(
      l => l.empId === emp.id && l.status === '已核准' && l.startDate.startsWith(monthStr)
    );
    const annualLeaveHours = empApprovedLeaves
      .filter(l => l.leaveType === '特休')
      .reduce((sum, l) => sum + l.hours, 0);
    const personalLeaveHours = empApprovedLeaves
      .filter(l => l.leaveType === '事假')
      .reduce((sum, l) => sum + l.hours, 0);
    const sickLeaveHours = empApprovedLeaves
      .filter(l => l.leaveType === '病假')
      .reduce((sum, l) => sum + l.hours, 0);
    const otherLeaveHours = empApprovedLeaves
      .filter(l => l.leaveType !== '特休' && l.leaveType !== '事假' && l.leaveType !== '病假')
      .reduce((sum, l) => sum + l.hours, 0);

    const empApprovedOvertimes = overtimeRequests.filter(
      o => o.empId === emp.id && o.status === '已核准' && o.date.startsWith(monthStr)
    );
    const weekdayOT = empApprovedOvertimes
      .filter(o => o.type === 'weekday')
      .reduce((sum, o) => sum + o.hours, 0);
    const weekendOT = empApprovedOvertimes
      .filter(o => o.type === 'weekend')
      .reduce((sum, o) => sum + o.hours, 0);
    const totalOT = weekdayOT + weekendOT;
    const otRate = ((totalOT / 46) * 100).toFixed(1);
    const remainingAnnualLeaveDays = ((emp.annualLeaveQuota * 8 - emp.annualLeaveUsed) / 8).toFixed(1);

    return [
      `EMP-${emp.id.toString().padStart(3, '0')}`,
      emp.name,
      emp.title,
      emp.dept,
      '22', // Standard working days
      actualAttendanceDays.toString(),
      lateCount.toString(),
      totalLateMinutes.toString(),
      annualLeaveHours.toString(),
      personalLeaveHours.toString(),
      sickLeaveHours.toString(),
      otherLeaveHours.toString(),
      weekdayOT.toFixed(1),
      weekendOT.toFixed(1),
      totalOT.toFixed(1),
      `${otRate}%`,
      `${remainingAnnualLeaveDays} 天`
    ].map(val => `"${val.replace(/"/g, '""')}"`).join(',');
  });

  // Include UTF-8 BOM so Excel opens Chinese text correctly
  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
}

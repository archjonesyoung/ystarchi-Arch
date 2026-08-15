import React, { useState } from 'react';
import { Employee, AttendanceRecord, LeaveRequest, OvertimeRequest, ToastMessage } from '../types';
import { FileSpreadsheet, Download, Copy, Filter, Calendar, Users, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { generateMonthlyAttendanceCSV } from '../utils/formatters';
import { soundManager } from '../utils/audio';

interface AttendanceReportsProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  overtimeRequests: OvertimeRequest[];
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const AttendanceReportsAndExport: React.FC<AttendanceReportsProps> = ({
  employees,
  attendanceRecords,
  leaveRequests,
  overtimeRequests,
  onAddToast
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-08');
  const [selectedEmpId, setSelectedEmpId] = useState<string>('all');
  const [activeView, setActiveView] = useState<'monthly' | 'detailed'>('monthly');

  // Handle Export CSV
  const handleExportCSV = () => {
    const csvContent = generateMonthlyAttendanceCSV(
      employees,
      attendanceRecords,
      leaveRequests,
      overtimeRequests,
      selectedMonth
    );

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `楊士騰建築師事務所_考勤月報_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    soundManager.playSuccessChime();
    onAddToast({
      type: 'success',
      title: '已匯出考勤月報 CSV！',
      message: `已成功下載 ${selectedMonth} 月份事務所完整考勤報表。`
    });
  };

  // Handle Copy CSV to Clipboard
  const handleCopyCSV = () => {
    const csvContent = generateMonthlyAttendanceCSV(
      employees,
      attendanceRecords,
      leaveRequests,
      overtimeRequests,
      selectedMonth
    );

    navigator.clipboard.writeText(csvContent);
    soundManager.playSuccessChime();

    onAddToast({
      type: 'success',
      title: '已複製 CSV 格式數據！',
      message: '已將考勤表格複製至剪貼簿，可直接貼至 Excel 或 Google Sheets。'
    });
  };

  // Filtered detailed records
  const filteredRecords = attendanceRecords
    .filter((r) => {
      if (!r.date.startsWith(selectedMonth)) return false;
      if (selectedEmpId !== 'all' && r.empId.toString() !== selectedEmpId) return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-amber-600" />
            打卡明細與考勤月報匯出中心
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            統整 6 位同仁出勤、遲到、差假及核准加班工時，支援標準 UTF-8 CSV 格式下載與剪貼簿複製。
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            id="btn-copy-csv"
            onClick={handleCopyCSV}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            複製 CSV 數據
          </button>

          <button
            id="btn-export-csv"
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-md transition flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Download className="w-4 h-4" />
            下載考勤月報 CSV
          </button>
        </div>
      </div>

      {/* Filter and View Switcher */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Calendar className="w-4 h-4 text-amber-600" />
            <span>統計月份：</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-800 font-mono"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Users className="w-4 h-4 text-amber-600" />
            <span>同仁篩選：</span>
            <select
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-800"
            >
              <option value="all">全體 6 位同仁</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id.toString()}>
                  {emp.name} ({emp.title})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* View Toggle */}
        <div className="bg-white p-1 rounded-lg border border-slate-200 flex items-center gap-1 text-xs font-semibold">
          <button
            onClick={() => setActiveView('monthly')}
            className={`px-3 py-1.5 rounded-md transition ${
              activeView === 'monthly'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            月度考勤彙總表 (6人總覽)
          </button>
          <button
            onClick={() => setActiveView('detailed')}
            className={`px-3 py-1.5 rounded-md transition ${
              activeView === 'detailed'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            每日打卡歷史明細表
          </button>
        </div>
      </div>

      {/* Monthly Summary View */}
      {activeView === 'monthly' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">
              {selectedMonth} 月度考勤與工時薪資核算總表
            </h3>
            <span className="text-xs text-slate-500 font-mono">標準全月工作天數：22 天 (176h)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100 text-slate-700 uppercase text-[11px] font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">員工資訊</th>
                  <th className="py-3 px-4 text-center">應出勤</th>
                  <th className="py-3 px-4 text-center">實到天數</th>
                  <th className="py-3 px-4 text-center">遲到次數</th>
                  <th className="py-3 px-4 text-center">特休 (全薪)</th>
                  <th className="py-3 px-4 text-center">事/病假</th>
                  <th className="py-3 px-4 text-center">核准加班</th>
                  <th className="py-3 px-4 text-center">46h上限率</th>
                  <th className="py-3 px-4 text-right">特休剩餘</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => {
                  const empAttendance = attendanceRecords.filter(
                    (r) => r.empId === emp.id && r.date.startsWith(selectedMonth)
                  );
                  const actualDays = empAttendance.filter(
                    (r) => r.status === '已上班' || r.status === '已下班' || r.status === '遲到上班'
                  ).length;
                  const lateCount = empAttendance.filter((r) => r.isLate).length;

                  const empApprovedLeaves = leaveRequests.filter(
                    (l) => l.empId === emp.id && l.status === '已核准' && l.startDate.startsWith(selectedMonth)
                  );
                  const annualHours = empApprovedLeaves
                    .filter((l) => l.leaveType === '特休')
                    .reduce((sum, l) => sum + l.hours, 0);
                  const otherLeaveHours = empApprovedLeaves
                    .filter((l) => l.leaveType !== '特休')
                    .reduce((sum, l) => sum + l.hours, 0);

                  const empApprovedOT = overtimeRequests.filter(
                    (o) => o.empId === emp.id && o.status === '已核准' && o.date.startsWith(selectedMonth)
                  );
                  const totalOT = empApprovedOT.reduce((sum, o) => sum + o.hours, 0);
                  const otPercent = Math.round((totalOT / 46) * 100);

                  const remainingAnnualDays = ((emp.annualLeaveQuota * 8 - emp.annualLeaveUsed) / 8).toFixed(1);

                  return (
                    <tr key={emp.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={emp.avatar}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block">{emp.name}</span>
                            <span className="text-[11px] text-slate-500">{emp.title}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-600">22 天</td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">
                        {actualDays} 天
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono">
                        {lateCount > 0 ? (
                          <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                            {lateCount} 次
                          </span>
                        ) : (
                          <span className="text-slate-400">0</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-medium text-slate-700">
                        {annualHours > 0 ? `${annualHours} h` : '--'}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-700">
                        {otherLeaveHours > 0 ? `${otherLeaveHours} h` : '--'}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-amber-700">
                        {totalOT > 0 ? `${totalOT.toFixed(1)} h` : '0 h'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                            otPercent > 80
                              ? 'bg-rose-100 text-rose-800'
                              : otPercent > 50
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {otPercent}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        {remainingAnnualDays} 天
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Detailed Date-by-Date View */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">
              每日上下班打卡明細歷史紀錄 (共 {filteredRecords.length} 筆)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100 text-slate-700 uppercase text-[11px] font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">出勤日期</th>
                  <th className="py-3 px-4">同仁</th>
                  <th className="py-3 px-4">上班打卡</th>
                  <th className="py-3 px-4">下班打卡</th>
                  <th className="py-3 px-4">出勤判定</th>
                  <th className="py-3 px-4">工時</th>
                  <th className="py-3 px-4">加班</th>
                  <th className="py-3 px-4">備註</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      該月份尚無符合篩選條件的打卡明細
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((r) => {
                    const emp = employees.find((e) => e.id === r.empId);

                    return (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-mono font-medium text-slate-800 whitespace-nowrap">
                          {r.date}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <img
                              src={emp?.avatar}
                              alt=""
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <span className="font-semibold text-slate-900">{emp?.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-800 whitespace-nowrap">
                          {r.clockIn || '--:--:--'}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-800 whitespace-nowrap">
                          {r.clockOut || '--:--:--'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {r.status === '已上班' ? (
                            <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-xs font-semibold">
                              準時到勤
                            </span>
                          ) : r.status === '遲到上班' ? (
                            <span className="text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full text-xs font-semibold">
                              遲到 ({r.lateMinutes} 分)
                            </span>
                          ) : r.status === '已下班' ? (
                            <span className="text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full text-xs font-semibold">
                              已正常下班
                            </span>
                          ) : (
                            <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full text-xs font-semibold">
                              {r.status}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                          {r.workHours} h
                        </td>
                        <td className="py-3.5 px-4 font-mono text-amber-700 whitespace-nowrap">
                          {r.overtimeHours > 0 ? `${r.overtimeHours} h` : '--'}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500 max-w-xs truncate" title={r.note}>
                          {r.note || '--'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

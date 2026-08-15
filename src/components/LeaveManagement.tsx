import React, { useState } from 'react';
import { Employee, LeaveRequest, LeaveType, ToastMessage } from '../types';
import { Calendar, Plus, Clock, ShieldCheck, AlertCircle, CheckCircle, XCircle, Info, User, HelpCircle, X } from 'lucide-react';
import { calculateHours } from '../utils/formatters';
import { soundManager } from '../utils/audio';

interface LeaveManagementProps {
  employees: Employee[];
  currentEmployee: Employee;
  leaveRequests: LeaveRequest[];
  onSubmitLeave: (request: Omit<LeaveRequest, 'id' | 'status' | 'appliedAt'>) => void;
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const LeaveManagement: React.FC<LeaveManagementProps> = ({
  employees,
  currentEmployee,
  leaveRequests,
  onSubmitLeave,
  onAddToast
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterEmpId, setFilterEmpId] = useState<string>('all');

  // Form State
  const [applicantId, setApplicantId] = useState<number>(currentEmployee.id);
  const [leaveType, setLeaveType] = useState<LeaveType>('特休');
  const [startDate, setStartDate] = useState<string>('2026-08-20');
  const [endDate, setEndDate] = useState<string>('2026-08-20');
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('18:00');
  const [agentId, setAgentId] = useState<number>(
    employees.find((e) => e.id !== currentEmployee.id)?.id || 2
  );
  const [reason, setReason] = useState<string>('');

  // Update applicant default when switching active user
  React.useEffect(() => {
    setApplicantId(currentEmployee.id);
    const firstOther = employees.find((e) => e.id !== currentEmployee.id);
    if (firstOther) {
      setAgentId(firstOther.id);
    }
  }, [currentEmployee, employees]);

  // Calculate hours dynamically
  const calculatedHours = React.useMemo(() => {
    const rawHours = calculateHours(startTime, endTime);
    // Deduct 1 hour lunch break (12:00-13:00) if spanning whole day
    if (startTime <= '12:00' && endTime >= '13:00') {
      return Math.max(0.5, rawHours - 1);
    }
    return Math.max(0.5, rawHours);
  }, [startTime, endTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      onAddToast({
        type: 'warning',
        title: '請填寫請假事由',
        message: '請輸入具體的請假原因與專案交接備註。'
      });
      return;
    }

    if (applicantId === agentId) {
      onAddToast({
        type: 'error',
        title: '職務代理人設定錯誤',
        message: '請假申請人不能指派自己為職務代理人。'
      });
      return;
    }

    onSubmitLeave({
      empId: applicantId,
      leaveType,
      startDate,
      endDate,
      startTime,
      endTime,
      hours: calculatedHours,
      reason: reason.trim(),
      agentId
    });

    soundManager.playClick();
    setIsModalOpen(false);
    setReason('');
  };

  // Filter requests
  const filteredRequests = leaveRequests.filter((req) => {
    if (filterType !== 'all' && req.leaveType !== filterType) return false;
    if (filterEmpId !== 'all' && req.empId.toString() !== filterEmpId) return false;
    return true;
  });

  const getLeaveTypeBadge = (type: LeaveType) => {
    const map: Record<LeaveType, string> = {
      特休: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      事假: 'bg-amber-100 text-amber-800 border-amber-300',
      病假: 'bg-rose-100 text-rose-800 border-rose-300',
      公假: 'bg-blue-100 text-blue-800 border-blue-300',
      婚假: 'bg-pink-100 text-pink-800 border-pink-300',
      喪假: 'bg-slate-100 text-slate-800 border-slate-300',
      生理假: 'bg-purple-100 text-purple-800 border-purple-300',
      '產假/陪產假': 'bg-indigo-100 text-indigo-800 border-indigo-300'
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${map[type] || 'bg-slate-100'}`}>
        {type}
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case '待審核':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-500 animate-pulse" /> 待主持建築師簽核
          </span>
        );
      case '已核准':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3 h-3 text-emerald-500" /> 已核准
          </span>
        );
      case '已駁回':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3 text-rose-500" /> 已駁回
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-amber-600" />
            請假管理與差假額度追蹤
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            依勞基法與事務所營運規範計算給薪標準，請假申請需指定同組代理人並經主持建築師簽核。
          </p>
        </div>

        <button
          id="btn-open-leave-modal"
          onClick={() => {
            soundManager.playClick();
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md transition transform active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          填寫請假申請單
        </button>
      </div>

      {/* Leave Rule Banner */}
      <div className="bg-slate-900 text-slate-200 rounded-xl p-4 border border-slate-800 text-xs">
        <div className="flex items-center gap-2 font-semibold text-amber-400 mb-2">
          <Info className="w-4 h-4" /> 事務所假別給薪規範說明：
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-slate-800/80 p-2.5 rounded-lg border border-slate-700/60">
            <strong className="text-emerald-400 block">特休假</strong>
            <span className="text-slate-400 text-[11px]">全薪 · 依勞基法年資核發</span>
          </div>
          <div className="bg-slate-800/80 p-2.5 rounded-lg border border-slate-700/60">
            <strong className="text-amber-400 block">事假</strong>
            <span className="text-slate-400 text-[11px]">不給薪 · 每年上限 14 天</span>
          </div>
          <div className="bg-slate-800/80 p-2.5 rounded-lg border border-slate-700/60">
            <strong className="text-rose-400 block">普通傷病假</strong>
            <span className="text-slate-400 text-[11px]">半薪 · 每年上限 30 天</span>
          </div>
          <div className="bg-slate-800/80 p-2.5 rounded-lg border border-slate-700/60">
            <strong className="text-blue-400 block">公假/會驗</strong>
            <span className="text-slate-400 text-[11px]">全薪 · 工地現勘/都審公聽</span>
          </div>
          <div className="bg-slate-800/80 p-2.5 rounded-lg border border-slate-700/60">
            <strong className="text-pink-400 block">婚假 / 喪假</strong>
            <span className="text-slate-400 text-[11px]">全薪 · 依親等天數規範</span>
          </div>
          <div className="bg-slate-800/80 p-2.5 rounded-lg border border-slate-700/60">
            <strong className="text-purple-400 block">生理 / 產假</strong>
            <span className="text-slate-400 text-[11px]">依勞基法規定期限辦理</span>
          </div>
        </div>
      </div>

      {/* 6 Members Leave Quota Tracking Cards */}
      <div>
        <h3 className="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
          <span>6 位成員差假年度額度與使用進度</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => {
            const totalQuotaHours = emp.annualLeaveQuota * 8;
            const remainingHours = Math.max(0, totalQuotaHours - emp.annualLeaveUsed);
            const remainingDays = (remainingHours / 8).toFixed(1);
            const usedDays = (emp.annualLeaveUsed / 8).toFixed(1);
            const usagePercent = Math.min(100, Math.round((emp.annualLeaveUsed / totalQuotaHours) * 100));

            return (
              <div
                key={emp.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow transition"
              >
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={emp.avatar}
                    alt={emp.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900 text-sm truncate">{emp.name}</h4>
                      <span className="text-[11px] text-slate-500 font-mono">年資起：{emp.joinedDate}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{emp.title} · {emp.dept}</p>
                  </div>
                </div>

                {/* Annual Leave Progress Bar */}
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">特休額度 (全薪)</span>
                    <span className="font-bold text-slate-800">
                      剩餘 <span className="text-emerald-600 font-mono text-sm">{remainingDays}</span> / {emp.annualLeaveQuota} 天
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        usagePercent > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${usagePercent}%` }}
                    ></div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/50">
                    <span>已用：{usedDays} 天 ({emp.annualLeaveUsed}h)</span>
                    <span>事假：{emp.personalLeaveUsed}h · 病假：{emp.sickLeaveUsed}h</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leave Request Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h3 className="font-bold text-slate-900 text-base">請假單歷史與簽核審查明細</h3>
            <p className="text-xs text-slate-500 mt-0.5">列出所有同仁提交之假單、職務代理人及主管批示紀錄</p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700"
            >
              <option value="all">所有假別</option>
              <option value="特休">特休</option>
              <option value="事假">事假</option>
              <option value="病假">病假</option>
              <option value="公假">公假</option>
              <option value="生理假">生理假</option>
            </select>

            <select
              value={filterEmpId}
              onChange={(e) => setFilterEmpId(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700"
            >
              <option value="all">所有同仁</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id.toString()}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100/80 text-slate-600 uppercase text-[11px] font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">申請單號</th>
                <th className="py-3 px-4">申請同仁</th>
                <th className="py-3 px-4">假別</th>
                <th className="py-3 px-4">請假區間</th>
                <th className="py-3 px-4">時數</th>
                <th className="py-3 px-4">職務代理人</th>
                <th className="py-3 px-4">請假事由</th>
                <th className="py-3 px-4">簽核狀態</th>
                <th className="py-3 px-4">主管批示</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    目前無符合條件的請假單紀錄
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => {
                  const emp = employees.find((e) => e.id === req.empId);
                  const agent = employees.find((e) => e.id === req.agentId);

                  return (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-600 whitespace-nowrap">
                        {req.id}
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
                      <td className="py-3.5 px-4 whitespace-nowrap">{getLeaveTypeBadge(req.leaveType)}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-700">
                        {req.startDate} {req.startTime} ~ {req.endTime}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-900 font-mono">
                        {req.hours} 小時
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-slate-700 font-medium">{agent?.name}</span>
                        <span className="text-[11px] text-slate-400 ml-1">({agent?.title})</span>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs text-slate-600 truncate" title={req.reason}>
                        {req.reason}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">{getStatusBadge(req.status)}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 max-w-xs truncate" title={req.approvalComment}>
                        {req.approvalComment ? (
                          <span className="text-slate-700">
                            {req.approvalComment} <span className="text-slate-400">({req.approverName})</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">尚無批示</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-lg">填寫請假申請單</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Applicant selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  請假同仁 (申請人)
                </label>
                <select
                  value={applicantId}
                  onChange={(e) => {
                    const newId = Number(e.target.value);
                    setApplicantId(newId);
                    // ensure agent is not the same
                    if (agentId === newId) {
                      const other = employees.find((emp) => emp.id !== newId);
                      if (other) setAgentId(other.id);
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-amber-500"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.title} · {emp.dept})
                    </option>
                  ))}
                </select>
              </div>

              {/* Leave Type */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">請假類別</label>
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-amber-500"
                  >
                    <option value="特休">特休 (全薪)</option>
                    <option value="事假">事假 (無薪)</option>
                    <option value="病假">病假 (半薪)</option>
                    <option value="公假">公假 (現勘/會驗 全薪)</option>
                    <option value="婚假">婚假 (全薪)</option>
                    <option value="喪假">喪假 (全薪)</option>
                    <option value="生理假">生理假</option>
                    <option value="產假/陪產假">產假/陪產假</option>
                  </select>
                </div>

                {/* Job Agent (Exclude applicant) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    職務代理人 <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={agentId}
                    onChange={(e) => setAgentId(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-amber-500"
                  >
                    {employees
                      .filter((e) => e.id !== applicantId)
                      .map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.title})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Date selection */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">請假開始日期</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      if (e.target.value > endDate) setEndDate(e.target.value);
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">請假結束日期</label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Time selection & Calculated hours */}
              <div className="grid grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">起算時間</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">截止時間</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                    required
                  />
                </div>

                <div className="bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-center">
                  <span className="text-[11px] text-amber-800 block font-medium">系統自動換算</span>
                  <span className="font-bold text-amber-900 font-mono text-base">{calculatedHours} 小時</span>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  請假事由與專案交接說明 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="請詳述請假原因、外出會驗地點，或專案圖面交接給代理人之備註..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-sm text-slate-800 focus:outline-amber-500"
                  required
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-md transition"
                >
                  送出申請單 (進入待審核)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Employee, OvertimeRequest, OvertimeType, PayType, ToastMessage } from '../types';
import { FileText, Plus, Clock, AlertTriangle, CheckCircle, XCircle, DollarSign, CalendarCheck, ShieldAlert, Sparkles, X } from 'lucide-react';
import { calculateHours } from '../utils/formatters';
import { soundManager } from '../utils/audio';

interface OvertimeManagementProps {
  employees: Employee[];
  currentEmployee: Employee;
  overtimeRequests: OvertimeRequest[];
  onSubmitOvertime: (request: Omit<OvertimeRequest, 'id' | 'status' | 'appliedAt'>) => void;
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const OvertimeManagement: React.FC<OvertimeManagementProps> = ({
  employees,
  currentEmployee,
  overtimeRequests,
  onSubmitOvertime,
  onAddToast
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterEmpId, setFilterEmpId] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Form State
  const [applicantId, setApplicantId] = useState<number>(currentEmployee.id);
  const [otDate, setOtDate] = useState<string>('2026-08-14');
  const [startTime, setStartTime] = useState<string>('18:00');
  const [endTime, setEndTime] = useState<string>('21:00');
  const [otType, setOtType] = useState<OvertimeType>('weekday');
  const [payType, setPayType] = useState<PayType>('pay');
  const [project, setProject] = useState<string>('【台中高鐵特區聯開商場案】都市設計審查幹事會回覆圖冊繪製');
  const [reason, setReason] = useState<string>('');

  React.useEffect(() => {
    setApplicantId(currentEmployee.id);
  }, [currentEmployee]);

  // Calculate hours dynamically
  const calculatedHours = React.useMemo(() => {
    return calculateHours(startTime, endTime);
  }, [startTime, endTime]);

  // Preset architectural project topics
  const projectPresets = [
    '【台中高鐵特區聯開商場案】都市設計審查幹事會回覆圖冊繪製',
    '【竹北自辦重劃住宅大樓新建工程】施工圖大樣與結構套繪檢討',
    '【陽明山別墅招待所】業主提案董事會 8K 光影渲染動畫製作',
    '【台北市大安區危老重建大樓】申請建造執照綠建築專章修正',
    '【新竹科學園區廠辦二期】消防審查現場會勘缺失改善圖說',
    '其他事務所專案（自行輸入）'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      onAddToast({
        type: 'warning',
        title: '請填寫加班事由',
        message: '請詳述加班所執行的專案圖面與任務內容。'
      });
      return;
    }

    if (calculatedHours <= 0) {
      onAddToast({
        type: 'error',
        title: '加班時數無效',
        message: '結束時間必須晚於開始時間。'
      });
      return;
    }

    // Check 46h cap
    const currentEmpApprovedOT = overtimeRequests
      .filter((o) => o.empId === applicantId && o.status === '已核准')
      .reduce((sum, o) => sum + o.hours, 0);

    if (currentEmpApprovedOT + calculatedHours > 46) {
      onAddToast({
        type: 'warning',
        title: '勞基法加班上限警示',
        message: `此筆申請將使同仁本月累計加班達 ${(currentEmpApprovedOT + calculatedHours).toFixed(1)} 小時，超過法定 46 小時上限！`
      });
    }

    onSubmitOvertime({
      empId: applicantId,
      date: otDate,
      startTime,
      endTime,
      hours: calculatedHours,
      type: otType,
      payType,
      project,
      reason: reason.trim()
    });

    soundManager.playClick();
    setIsModalOpen(false);
    setReason('');
  };

  // Filter requests
  const filteredRequests = overtimeRequests.filter((req) => {
    if (filterEmpId !== 'all' && req.empId.toString() !== filterEmpId) return false;
    if (filterStatus !== 'all' && req.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-amber-600" />
            加班統計與工時上限控管
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            平日 18:00 後起算（前2小時 1.34x，後2小時 1.67x），每月法定加班時數上限為 46 小時。
          </p>
        </div>

        <button
          id="btn-open-ot-modal"
          onClick={() => {
            soundManager.playClick();
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md transition transform active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          填寫加班申請單
        </button>
      </div>

      {/* Labor Law Overtime Cap Progress Cards for 6 Members */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span>本月 (8月) 6 位成員累計加班時數與 46 小時上限預警</span>
          </h3>
          <span className="text-xs text-slate-500">法定單月加班上限：46 小時</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => {
            const approvedOT = overtimeRequests
              .filter((o) => o.empId === emp.id && o.status === '已核准')
              .reduce((sum, o) => sum + o.hours, 0);

            const pendingOT = overtimeRequests
              .filter((o) => o.empId === emp.id && o.status === '待審核')
              .reduce((sum, o) => sum + o.hours, 0);

            const percent = Math.min(100, Math.round((approvedOT / 46) * 100));
            const isNearLimit = approvedOT >= 36.8; // >80%
            const isOverLimit = approvedOT >= 46;

            return (
              <div
                key={emp.id}
                className={`bg-white rounded-xl border p-4 shadow-sm hover:shadow transition ${
                  isOverLimit
                    ? 'border-rose-300 ring-2 ring-rose-500/20'
                    : isNearLimit
                    ? 'border-amber-300 ring-2 ring-amber-500/20'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={emp.avatar}
                      alt={emp.name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{emp.name}</h4>
                      <p className="text-xs text-slate-500">{emp.title}</p>
                    </div>
                  </div>

                  {isNearLimit && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                      <AlertTriangle className="w-3 h-3 text-rose-500" /> 上限警戒
                    </span>
                  )}
                </div>

                {/* Overtime Progress */}
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-slate-600 font-medium">累計核准加班</span>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      <span
                        className={
                          isOverLimit
                            ? 'text-rose-600 text-base'
                            : isNearLimit
                            ? 'text-amber-600 text-base'
                            : 'text-emerald-600 text-base'
                        }
                      >
                        {approvedOT.toFixed(1)}
                      </span>{' '}
                      / 46 hr ({percent}%)
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-500 ${
                        isOverLimit
                          ? 'bg-rose-500'
                          : isNearLimit
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>剩餘可用額度：{(46 - approvedOT).toFixed(1)} h</span>
                    {pendingOT > 0 && <span className="text-amber-600 font-medium">待審中：{pendingOT.toFixed(1)} h</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overtime Requests History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h3 className="font-bold text-slate-900 text-base">加班單審查與明細紀錄表</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              呈列建築專案加班項目、加班費或補休核算與主持建築師簽核狀態
            </p>
          </div>

          <div className="flex items-center gap-2">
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

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700"
            >
              <option value="all">所有簽核狀態</option>
              <option value="待審核">待審核</option>
              <option value="已核准">已核准</option>
              <option value="已駁回">已駁回</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100/80 text-slate-600 uppercase text-[11px] font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">加班單號</th>
                <th className="py-3 px-4">加班同仁</th>
                <th className="py-3 px-4">加班日期</th>
                <th className="py-3 px-4">時段</th>
                <th className="py-3 px-4">時數</th>
                <th className="py-3 px-4">給付方式</th>
                <th className="py-3 px-4">專案與事由</th>
                <th className="py-3 px-4">簽核狀態</th>
                <th className="py-3 px-4">簽核註記</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    目前無符合條件的加班單紀錄
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => {
                  const emp = employees.find((e) => e.id === req.empId);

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
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-700">
                        {req.date} ({req.type === 'weekday' ? '平日' : '假日'})
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono text-slate-600">
                        {req.startTime} ~ {req.endTime}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-900 font-mono">
                        {req.hours} hr
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {req.payType === 'pay' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <DollarSign className="w-3 h-3" /> 加班費 (加成)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-300">
                            <CalendarCheck className="w-3 h-3" /> 轉為補休
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs text-slate-700">
                        <div className="font-medium text-slate-900 truncate" title={req.project}>
                          {req.project}
                        </div>
                        <div className="text-xs text-slate-500 truncate" title={req.reason}>
                          {req.reason}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {req.status === '待審核' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3 text-amber-500 animate-pulse" /> 待主持建築師簽核
                          </span>
                        ) : req.status === '已核准' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle className="w-3 h-3 text-emerald-500" /> 已核准
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            <XCircle className="w-3 h-3 text-rose-500" /> 已駁回
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 max-w-xs truncate">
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

      {/* Apply Overtime Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-lg">填寫加班申請單</h3>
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
                  加班同仁 (申請人)
                </label>
                <select
                  value={applicantId}
                  onChange={(e) => setApplicantId(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-amber-500"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.title} · {emp.dept})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Overtime Type */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">加班日期</label>
                  <input
                    type="date"
                    value={otDate}
                    onChange={(e) => setOtDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">加班類型</label>
                  <select
                    value={otType}
                    onChange={(e) => setOtType(e.target.value as OvertimeType)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-amber-500"
                  >
                    <option value="weekday">平日加班 (18:00起算)</option>
                    <option value="weekend">假日 / 休息日加班</option>
                  </select>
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
                  <span className="text-[11px] text-amber-800 block font-medium">合計加班時數</span>
                  <span className="font-bold text-amber-900 font-mono text-base">{calculatedHours} 小時</span>
                </div>
              </div>

              {/* Pay type: Pay vs Comp */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">給付方式選擇 (雙軌制)</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition ${
                    payType === 'pay' ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <input
                      type="radio"
                      name="payType"
                      checked={payType === 'pay'}
                      onChange={() => setPayType('pay')}
                      className="text-emerald-600"
                    />
                    <div>
                      <span className="font-semibold text-xs block">領取加班費</span>
                      <span className="text-[10px] text-slate-500">依法定加成倍率發放</span>
                    </div>
                  </label>

                  <label className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition ${
                    payType === 'comp' ? 'bg-blue-50 border-blue-400 text-blue-900' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <input
                      type="radio"
                      name="payType"
                      checked={payType === 'comp'}
                      onChange={() => setPayType('comp')}
                      className="text-blue-600"
                    />
                    <div>
                      <span className="font-semibold text-xs block">轉為補休時數</span>
                      <span className="text-[10px] text-slate-500">1:1 存入同仁補休額度</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Project name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  建築專案名稱 <span className="text-rose-500">*</span>
                </label>
                <select
                  value={project}
                  onChange={(e) => setProject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 mb-1.5 focus:outline-amber-500"
                >
                  {projectPresets.map((p, idx) => (
                    <option key={idx} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                {project === '其他事務所專案（自行輸入）' && (
                  <input
                    type="text"
                    placeholder="請輸入專案名稱與代碼..."
                    onChange={(e) => setProject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800"
                    required
                  />
                )}
              </div>

              {/* Detailed Reason */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  加班事由與具體工作任務 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="如：因應明日都審委員會送件修正立面圖說、夜間施工監造灌漿會驗等..."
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
                  送出加班申請單
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

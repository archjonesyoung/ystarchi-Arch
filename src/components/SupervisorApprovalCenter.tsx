import React, { useState } from 'react';
import { Employee, LeaveRequest, OvertimeRequest, ToastMessage } from '../types';
import { CheckSquare, ShieldCheck, CheckCircle2, XCircle, Clock, CheckCheck, MessageSquare, AlertCircle, ArrowRight, UserCheck, Sparkles, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/audio';

interface SupervisorApprovalCenterProps {
  employees: Employee[];
  currentEmployee: Employee;
  leaveRequests: LeaveRequest[];
  overtimeRequests: OvertimeRequest[];
  onApproveLeave: (id: string, comment: string, isApproved: boolean) => void;
  onApproveOvertime: (id: string, comment: string, isApproved: boolean) => void;
  onBatchApproveAll: () => void;
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const SupervisorApprovalCenter: React.FC<SupervisorApprovalCenterProps> = ({
  employees,
  currentEmployee,
  leaveRequests,
  overtimeRequests,
  onApproveLeave,
  onApproveOvertime,
  onBatchApproveAll,
  onAddToast
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'leave' | 'overtime'>('leave');

  // Modal review state
  const [reviewingItem, setReviewingItem] = useState<{
    type: 'leave' | 'overtime';
    data: LeaveRequest | OvertimeRequest;
  } | null>(null);

  const [decision, setDecision] = useState<'approve' | 'reject'>('approve');
  const [comment, setComment] = useState<string>('同意核准，請依照專案時程與代理機制妥善執行。');

  // Pending items
  const pendingLeaves = leaveRequests.filter((l) => l.status === '待審核');
  const pendingOvertimes = overtimeRequests.filter((o) => o.status === '待審核');
  const totalPending = pendingLeaves.length + pendingOvertimes.length;

  const isSupervisor = currentEmployee.role === 'supervisor';

  const handleOpenReview = (type: 'leave' | 'overtime', data: LeaveRequest | OvertimeRequest) => {
    setReviewingItem({ type, data });
    setDecision('approve');
    setComment(
      type === 'leave'
        ? '同意請假申請，請確認代理人已充分交接相關圖說。'
        : '同意加班，請注意工區安全與身心健康，感謝為專案付出。'
    );
    soundManager.playClick();
  };

  const handleConfirmDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      onAddToast({
        type: 'warning',
        title: '請填寫簽核批示',
        message: '主管簽核時請務必填寫批核備註或退回說明。'
      });
      return;
    }

    if (!reviewingItem) return;

    if (decision === 'approve') {
      soundManager.playSuccessChime();
    } else {
      soundManager.playClick();
    }

    if (reviewingItem.type === 'leave') {
      onApproveLeave(reviewingItem.data.id, comment.trim(), decision === 'approve');
    } else {
      onApproveOvertime(reviewingItem.data.id, comment.trim(), decision === 'approve');
    }

    setReviewingItem(null);
  };

  const handleBatchApprove = () => {
    if (totalPending === 0) {
      onAddToast({
        type: 'info',
        title: '無待簽核案件',
        message: '目前沒有任何待審核的請假或加班單據。'
      });
      return;
    }

    onBatchApproveAll();
    soundManager.playWin();

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // silent
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold mb-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            主持建築師專屬簽核中心 (楊士騰 建築師)
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-sans">
            主管批示與電子簽核決策中心
          </h2>
          <p className="text-slate-300 text-sm mt-1 max-w-xl">
            提供單筆詳細查閱批覆、批註簽核意見備註，或使用一鍵快速批量核准所有待簽差勤單據。
          </p>
        </div>

        {/* Action: Batch Approve */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            id="btn-batch-approve-all"
            disabled={totalPending === 0}
            onClick={handleBatchApprove}
            className={`w-full sm:w-auto px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition transform active:scale-95 ${
              totalPending > 0
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 shadow-amber-500/20 cursor-pointer'
                : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
            }`}
          >
            <CheckCheck className="w-5 h-5" />
            一鍵批量核准所有待簽 ({totalPending} 筆)
          </button>
        </div>
      </div>

      {/* Role notice banner if viewing as other staff */}
      {!isSupervisor && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-3 text-xs sm:text-sm text-amber-800">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              您目前模擬之身分為<strong>「{currentEmployee.name}」</strong>。系統已開放預覽簽核功能，亦可透過頂部切換至<strong>「楊士騰」</strong>體驗主管完整簽署權限。
            </span>
          </div>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          id="tab-pending-leaves"
          onClick={() => {
            setActiveSubTab('leave');
            soundManager.playClick();
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
            activeSubTab === 'leave'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>待審核請假單</span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold ${
              pendingLeaves.length > 0 ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 text-slate-600'
            }`}
          >
            {pendingLeaves.length}
          </span>
        </button>

        <button
          id="tab-pending-overtimes"
          onClick={() => {
            setActiveSubTab('overtime');
            soundManager.playClick();
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
            activeSubTab === 'overtime'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>待審核加班單</span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold ${
              pendingOvertimes.length > 0 ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 text-slate-600'
            }`}
          >
            {pendingOvertimes.length}
          </span>
        </button>
      </div>

      {/* Content depending on subtab */}
      {activeSubTab === 'leave' ? (
        <div className="space-y-4">
          {pendingLeaves.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-base">目前無待簽核的請假單據</h3>
              <p className="text-xs text-slate-500 mt-1">所有同仁差假申請皆已完成批核。</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pendingLeaves.map((req) => {
                const emp = employees.find((e) => e.id === req.empId);
                const agent = employees.find((e) => e.id === req.agentId);

                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={emp?.avatar}
                            alt=""
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                          />
                          <div>
                            <h4 className="font-bold text-slate-900 text-base">{emp?.name}</h4>
                            <p className="text-xs text-slate-500">{emp?.title} · {emp?.dept}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {req.leaveType}
                          </span>
                          <span className="block text-[10px] text-slate-400 font-mono mt-1">
                            {req.appliedAt}
                          </span>
                        </div>
                      </div>

                      {/* Details Box */}
                      <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 space-y-2 text-xs mb-4">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">請假區間：</span>
                          <span className="font-semibold text-slate-800">
                            {req.startDate} ({req.startTime} ~ {req.endTime})
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">申請時數：</span>
                          <span className="font-bold text-amber-700 font-mono text-sm">
                            {req.hours} 小時
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">職務代理人：</span>
                          <span className="font-medium text-slate-800">
                            {agent?.name} ({agent?.title})
                          </span>
                        </div>

                        <div className="pt-2 border-t border-slate-200/60">
                          <span className="text-slate-500 block mb-0.5 font-medium">請假事由：</span>
                          <p className="text-slate-700 leading-relaxed">{req.reason}</p>
                        </div>
                      </div>
                    </div>

                    {/* Action */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-400 font-mono">單號: {req.id}</span>
                      <button
                        id={`btn-review-leave-${req.id}`}
                        onClick={() => handleOpenReview('leave', req)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow transition cursor-pointer flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        批示簽核
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {pendingOvertimes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-base">目前無待簽核的加班單據</h3>
              <p className="text-xs text-slate-500 mt-1">所有同仁加班申請皆已完成批核。</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pendingOvertimes.map((req) => {
                const emp = employees.find((e) => e.id === req.empId);

                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={emp?.avatar}
                            alt=""
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                          />
                          <div>
                            <h4 className="font-bold text-slate-900 text-base">{emp?.name}</h4>
                            <p className="text-xs text-slate-500">{emp?.title} · {emp?.dept}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                            {req.payType === 'pay' ? '加班費' : '補休'}
                          </span>
                          <span className="block text-[10px] text-slate-400 font-mono mt-1">
                            {req.appliedAt}
                          </span>
                        </div>
                      </div>

                      {/* Details Box */}
                      <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 space-y-2 text-xs mb-4">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">加班日期與時段：</span>
                          <span className="font-semibold text-slate-800">
                            {req.date} ({req.startTime} ~ {req.endTime})
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">申請時數：</span>
                          <span className="font-bold text-amber-700 font-mono text-sm">
                            {req.hours} 小時 ({req.type === 'weekday' ? '平日加班' : '假日加班'})
                          </span>
                        </div>

                        <div>
                          <span className="text-slate-500 block mb-0.5 font-medium">專案名稱：</span>
                          <span className="font-semibold text-slate-900">{req.project}</span>
                        </div>

                        <div className="pt-2 border-t border-slate-200/60">
                          <span className="text-slate-500 block mb-0.5 font-medium">加班事由說明：</span>
                          <p className="text-slate-700 leading-relaxed">{req.reason}</p>
                        </div>
                      </div>
                    </div>

                    {/* Action */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-400 font-mono">單號: {req.id}</span>
                      <button
                        id={`btn-review-ot-${req.id}`}
                        onClick={() => handleOpenReview('overtime', req)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow transition cursor-pointer flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        批示簽核
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Supervisor Approval Decision Modal */}
      {reviewingItem && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-lg">主持建築師簽核決策</h3>
              </div>
              <button
                onClick={() => setReviewingItem(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDecision} className="p-6 space-y-4">
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">申請單號：</span>
                  <span className="font-mono font-bold text-slate-800">{reviewingItem.data.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">簽核主管：</span>
                  <span className="font-bold text-slate-900">
                    楊士騰 (主持建築師)
                  </span>
                </div>
              </div>

              {/* Decision Toggle */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">簽核決策</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setDecision('approve');
                      setComment('同意申請，請依循事務所規範辦理。');
                    }}
                    className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-bold text-sm transition ${
                      decision === 'approve'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    同意核准 (Approve)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDecision('reject');
                      setComment('請重新檢討專案交接圖說與必要性後再行提交。');
                    }}
                    className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-bold text-sm transition ${
                      decision === 'reject'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-md'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    退回駁回 (Reject)
                  </button>
                </div>
              </div>

              {/* Comment */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  簽核批示與意見備註 <span className="text-rose-500">* (必填)</span>
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="請輸入簽核批示或退回之修正建議..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-sm text-slate-800 focus:outline-amber-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setReviewingItem(null)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className={`px-6 py-2 rounded-xl text-sm font-bold text-white shadow-md transition ${
                    decision === 'approve'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  確認簽核送出
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

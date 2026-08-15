import React, { useState } from 'react';
import { Employee, AttendanceRecord, ToastMessage } from '../types';
import {
  Users,
  Phone,
  Mail,
  Building,
  Award,
  Calendar,
  Sparkles,
  PhoneCall,
  Edit3,
  Plus,
  RotateCcw,
  X,
  Check,
  UserCheck,
  ShieldAlert,
  Image as ImageIcon
} from 'lucide-react';
import { soundManager } from '../utils/audio';
import { EMPLOYEES as DEFAULT_EMPLOYEES } from '../data/initialData';

interface StaffDirectoryProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  onUpdateEmployee: (employee: Employee) => void;
  onAddEmployee: (employee: Employee) => void;
  onResetEmployees: () => void;
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const StaffDirectory: React.FC<StaffDirectoryProps> = ({
  employees,
  attendanceRecords,
  onUpdateEmployee,
  onAddEmployee,
  onResetEmployees,
  onAddToast
}) => {
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'create'>('edit');
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formEnglishName, setFormEnglishName] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formDept, setFormDept] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formExt, setFormExt] = useState('');
  const [formRole, setFormRole] = useState<'supervisor' | 'staff'>('staff');
  const [formAnnualLeaveQuota, setFormAnnualLeaveQuota] = useState(10);
  const [formSpecialty, setFormSpecialty] = useState('');
  const [formAvatar, setFormAvatar] = useState('');

  // Open edit modal
  const handleOpenEdit = (emp: Employee) => {
    setEditingEmp(emp);
    setModalMode('edit');
    setFormName(emp.name);
    setFormEnglishName(emp.englishName || '');
    setFormTitle(emp.title);
    setFormDept(emp.dept);
    setFormEmail(emp.email);
    setFormPhone(emp.phone);
    setFormExt(emp.ext);
    setFormRole(emp.role);
    setFormAnnualLeaveQuota(emp.annualLeaveQuota);
    setFormSpecialty(emp.specialty);
    setFormAvatar(emp.avatar);
    setIsModalOpen(true);
    soundManager.playClick();
  };

  // Open create modal
  const handleOpenCreate = () => {
    setEditingEmp(null);
    setModalMode('create');
    setFormName('');
    setFormEnglishName('');
    setFormTitle('專案設計師');
    setFormDept('專案設計一部');
    setFormEmail('new.member@yang-arch.tw');
    setFormPhone('0912-000-000');
    setFormExt('205');
    setFormRole('staff');
    setFormAnnualLeaveQuota(7);
    setFormSpecialty('建築設計、施工圖面繪製');
    setFormAvatar('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80');
    setIsModalOpen(true);
    soundManager.playClick();
  };

  // Submit form
  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      onAddToast({
        type: 'warning',
        title: '請填寫同仁姓名',
        message: '姓名欄位不得為空。'
      });
      return;
    }

    if (modalMode === 'edit' && editingEmp) {
      const updated: Employee = {
        ...editingEmp,
        name: formName.trim(),
        englishName: formEnglishName.trim() || 'Staff Member',
        title: formTitle.trim() || '同仁',
        dept: formDept.trim() || '設計組',
        email: formEmail.trim() || `${formName}@yang-arch.tw`,
        phone: formPhone.trim() || '0900-000-000',
        ext: formExt.trim() || '100',
        role: formRole,
        annualLeaveQuota: Number(formAnnualLeaveQuota) || 7,
        specialty: formSpecialty.trim() || '建築設計相關業務',
        avatar: formAvatar.trim() || editingEmp.avatar
      };
      onUpdateEmployee(updated);
      onAddToast({
        type: 'success',
        title: '已更新同仁資料',
        message: `【${updated.name}】(${updated.title}) 的基本資料與職稱已成功儲存。`
      });
    } else {
      const newId = Math.max(...employees.map((e) => e.id), 0) + 1;
      const created: Employee = {
        id: newId,
        name: formName.trim(),
        englishName: formEnglishName.trim() || 'New Member',
        title: formTitle.trim() || '專案設計師',
        dept: formDept.trim() || '設計組',
        email: formEmail.trim() || `emp${newId}@yang-arch.tw`,
        phone: formPhone.trim() || '0900-000-000',
        ext: formExt.trim() || `${200 + newId}`,
        role: formRole,
        annualLeaveQuota: Number(formAnnualLeaveQuota) || 7,
        annualLeaveUsed: 0,
        personalLeaveUsed: 0,
        sickLeaveUsed: 0,
        joinedDate: new Date().toISOString().split('T')[0],
        specialty: formSpecialty.trim() || '建築設計相關業務',
        avatar:
          formAvatar.trim() ||
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80'
      };
      onAddEmployee(created);
      onAddToast({
        type: 'success',
        title: '已新增同仁',
        message: `【${created.name}】(${created.title}) 已成功加入事務所名單！`
      });
    }

    soundManager.playSuccessChime();
    setIsModalOpen(false);
  };

  // Reset to default
  const handleResetConfirm = () => {
    if (window.confirm('確定要將通訊錄所有同仁名單恢復為系統預設 6 位成員嗎？')) {
      onResetEmployees();
      soundManager.playClick();
      onAddToast({
        type: 'info',
        title: '已恢復預設同仁名單',
        message: '已將 6 位成員名冊與初始額度重置為預設資料。'
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold mb-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            楊士騰建築師事務所 核心工作團隊名冊
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-sans">
            事務所成員通訊錄與資料維護
          </h2>
          <p className="text-slate-300 text-sm mt-1 max-w-xl">
            提供全體同仁即時聯絡資訊、手機撥打、分機查詢，並可隨時在線上修改姓名、職稱、電話、部門與特休額度。
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            id="btn-add-staff"
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md transition flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            新增成員
          </button>

          <button
            id="btn-reset-staff"
            onClick={handleResetConfirm}
            title="恢復為系統預設6位成員"
            className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            恢復預設名單
          </button>
        </div>
      </div>

      {/* Office Contact Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
        <div className="flex items-center gap-6 flex-wrap">
          <div>
            <span className="text-slate-400">事務所總機：</span>
            <strong className="text-slate-900 font-mono font-bold">(02) 2700-8800</strong>
          </div>
          <div>
            <span className="text-slate-400">傳真電話：</span>
            <strong className="text-slate-900 font-mono">(02) 2700-8801</strong>
          </div>
          <div>
            <span className="text-slate-400">辦公室地址：</span>
            <span className="text-slate-800">台北市大安區復興南路二段 128 號 7 樓</span>
          </div>
        </div>
        <div className="text-amber-600 font-semibold bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
          目前總編制：{employees.length} 位成員
        </div>
      </div>

      {/* Member Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map((emp) => {
          const todayRecord = attendanceRecords.find((r) => r.empId === emp.id);
          const status = todayRecord?.status || '未打卡';

          return (
            <div
              key={emp.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Card Top / Avatar & Title Header */}
                <div className="p-6 bg-gradient-to-br from-slate-50 to-slate-100/60 border-b border-slate-100 relative">
                  <div className="flex items-start gap-4">
                    <div className="relative shrink-0">
                      <img
                        src={emp.avatar}
                        alt={emp.name}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80';
                        }}
                      />
                      {emp.role === 'supervisor' && (
                        <div
                          className="absolute -bottom-1.5 -right-1.5 bg-amber-600 text-white p-1 rounded-full shadow"
                          title="主持建築師 / 主管權限"
                        >
                          <Award className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="text-lg font-bold text-slate-900 truncate flex items-center gap-1.5">
                          {emp.name}
                        </h3>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold shrink-0">
                          分機 {emp.ext}
                        </span>
                      </div>
                      <p className="text-xs text-amber-700 font-semibold truncate">{emp.title}</p>
                      <p className="text-xs text-slate-400 font-mono truncate">{emp.englishName}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1 truncate">
                        <Building className="w-3 h-3 text-slate-400 shrink-0" /> {emp.dept}
                      </p>
                    </div>
                  </div>

                  {/* Attendance badge & leave quota */}
                  <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-slate-500">
                      <span>今日出勤：</span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded-full text-[11px] ${
                          status === '已上班'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : status === '遲到上班'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : status === '請假中'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <span className="text-[11px] text-slate-500 font-mono">
                      特休額度：<strong className="text-slate-800">{emp.annualLeaveQuota}</strong> 天
                    </span>
                  </div>
                </div>

                {/* Specialty & Info */}
                <div className="p-6 space-y-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700 block mb-1">主要職掌與專長領域：</span>
                    <p className="text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100 min-h-[52px]">
                      {emp.specialty || '無特別備註'}
                    </p>
                  </div>

                  <div className="space-y-2 pt-1 text-slate-600">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                      <a
                        href={`mailto:${emp.email}`}
                        className="text-amber-700 hover:underline font-mono truncate"
                      >
                        {emp.email}
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-500">到職服務：{emp.joinedDate}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Edit and Click-to-Call */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center gap-2">
                <button
                  id={`btn-edit-staff-${emp.id}`}
                  onClick={() => handleOpenEdit(emp)}
                  className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl font-semibold text-xs shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
                  title="修改同仁資料與職稱"
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                  修改資料
                </button>

                <a
                  href={`tel:${emp.phone}`}
                  onClick={() => soundManager.playClick()}
                  className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  直撥 ({emp.phone})
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit / Create Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base">
                  {modalMode === 'edit' ? `修改同仁資料：${editingEmp?.name}` : '新增事務所同仁名單'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveEmployee} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    中文姓名 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="如：楊士騰、林思妤..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-sm text-slate-900 font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">英文姓名 / 拼音</label>
                  <input
                    type="text"
                    value={formEnglishName}
                    onChange={(e) => setFormEnglishName(e.target.value)}
                    placeholder="如：Shih-Teng Yang"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    職稱 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="如：專案建築師、3D繪圖師..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">所屬部門</label>
                  <input
                    type="text"
                    value={formDept}
                    onChange={(e) => setFormDept(e.target.value)}
                    placeholder="如：專案設計一部、工務監造部..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">分機號碼</label>
                  <input
                    type="text"
                    value={formExt}
                    onChange={(e) => setFormExt(e.target.value)}
                    placeholder="如：101, 201"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">手機號碼</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="0912-345-678"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">特休額度 (天/年)</label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={formAnnualLeaveQuota}
                    onChange={(e) => setFormAnnualLeaveQuota(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">電子郵件 (Email)</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="name@yang-arch.tw"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">系統權限角色</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as 'supervisor' | 'staff')}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900"
                  >
                    <option value="staff">一般同仁 (打卡、請假、加班、點餐)</option>
                    <option value="supervisor">主管 / 主持建築師 (具單據簽核審批權限)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">大頭貼照片 URL (支援網址)</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formAvatar}
                    onChange={(e) => setFormAvatar(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 font-mono text-[11px]"
                  />
                  {formAvatar && (
                    <img
                      src={formAvatar}
                      alt="預覽"
                      className="w-9 h-9 rounded-lg object-cover border border-slate-300 shrink-0"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">主要職掌與專長業務描述</label>
                <textarea
                  rows={3}
                  value={formSpecialty}
                  onChange={(e) => setFormSpecialty(e.target.value)}
                  placeholder="如：建照申請、法規檢討、都審簡報、施工圖套繪、工務監造..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900"
                />
              </div>

              {/* Modal Actions */}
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
                  className="px-5 py-2 rounded-xl font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-md transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  儲存並更新資料
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

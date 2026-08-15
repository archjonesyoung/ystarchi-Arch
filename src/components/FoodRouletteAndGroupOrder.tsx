import React, { useState, useRef, useEffect } from 'react';
import { Employee, RestaurantOption, GroupOrderItem, ToastMessage } from '../types';
import { Coffee, Utensils, Sparkles, Plus, Copy, Trash2, CheckCircle2, RotateCw, Phone, Star, Tag, ShoppingBag, Send, AlertCircle, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/audio';
import { formatLineOrderMessage } from '../utils/formatters';

interface FoodRouletteProps {
  employees: Employee[];
  currentEmployee: Employee;
  restaurants: RestaurantOption[];
  groupOrders: GroupOrderItem[];
  selectedRestaurant: RestaurantOption;
  onSelectRestaurant: (restaurant: RestaurantOption) => void;
  onAddRestaurant: (restaurant: RestaurantOption) => void;
  onAddOrderItem: (item: Omit<GroupOrderItem, 'id' | 'createdAt'>) => void;
  onDeleteOrderItem: (id: string) => void;
  onClearOrderBoard: () => void;
  onAddToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const FoodRouletteAndGroupOrder: React.FC<FoodRouletteProps> = ({
  employees,
  currentEmployee,
  restaurants,
  groupOrders,
  selectedRestaurant,
  onSelectRestaurant,
  onAddRestaurant,
  onAddOrderItem,
  onDeleteOrderItem,
  onClearOrderBoard,
  onAddToast
}) => {
  const [mode, setMode] = useState<'lunch' | 'teatime'>('lunch');
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotationAngle, setRotationAngle] = useState(0);
  const [winningRestaurant, setWinningRestaurant] = useState<RestaurantOption | null>(selectedRestaurant);
  const [isAddRestModalOpen, setIsAddRestModalOpen] = useState(false);

  // New Restaurant Form
  const [newRestName, setNewRestName] = useState('');
  const [newRestTag, setNewRestTag] = useState('');
  const [newRestPrice, setNewRestPrice] = useState('$100-$150');
  const [newRestPhone, setNewRestPhone] = useState('');
  const [newRestRec, setNewRestRec] = useState('');

  // Order item entry form
  const [orderEmpId, setOrderEmpId] = useState<number>(currentEmployee.id);
  const [orderItemName, setOrderItemName] = useState<string>('');
  const [orderPrice, setOrderPrice] = useState<number>(110);
  const [orderNote, setOrderNote] = useState<string>('正常');

  useEffect(() => {
    setOrderEmpId(currentEmployee.id);
  }, [currentEmployee]);

  // Current category restaurants
  const activeRestaurants = restaurants.filter((r) => r.category === mode);

  // Palette for wheel slices
  const sliceColors = [
    '#F59E0B', '#3B82F6', '#10B981', '#EC4899',
    '#8B5CF6', '#F97316', '#14B8A6', '#6366F1'
  ];

  // Spin Roulette Logic with dynamic audio ticking & physical deceleration
  const spinWheel = () => {
    if (isSpinning || activeRestaurants.length === 0) return;

    setIsSpinning(true);
    soundManager.playClick();

    const count = activeRestaurants.length;
    const sliceAngle = 360 / count;
    const randomExtraSpins = 5 + Math.floor(Math.random() * 3); // 5 to 7 full rounds
    const randomIndex = Math.floor(Math.random() * count);
    
    // Calculate final target angle
    // In standard wheel: top pointer is at 270 deg (or 0 deg top)
    const targetSliceCenter = randomIndex * sliceAngle + sliceAngle / 2;
    const finalAngle = rotationAngle + randomExtraSpins * 360 + (360 - targetSliceCenter);

    // Audio ticking intervals during deceleration
    const totalDuration = 3500;
    const startTime = Date.now();

    const tickInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= totalDuration) {
        clearInterval(tickInterval);
      } else {
        soundManager.playTick(600 + Math.sin(elapsed / 100) * 100);
      }
    }, 120);

    setRotationAngle(finalAngle);

    setTimeout(() => {
      clearInterval(tickInterval);
      setIsSpinning(false);
      const chosen = activeRestaurants[randomIndex];
      setWinningRestaurant(chosen);
      onSelectRestaurant(chosen);
      soundManager.playWin();

      try {
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.5 }
        });
      } catch {
        // silent
      }

      onAddToast({
        type: 'success',
        title: `🎰 轉盤結果：${chosen.name}！`,
        message: `推薦餐點：${chosen.recommended}。已自動將點餐板切換至該店家！`
      });
    }, totalDuration);
  };

  // Add custom restaurant
  const handleCreateRestaurant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRestName.trim()) return;

    const newRest: RestaurantOption = {
      id: `custom-rest-${Date.now()}`,
      name: newRestName.trim(),
      category: mode,
      tag: newRestTag.trim() || '私房推薦美食',
      rating: 4.8,
      avgPrice: newRestPrice,
      recommended: newRestRec.trim() || '招牌特餐',
      phone: newRestPhone.trim(),
      isCustom: true
    };

    onAddRestaurant(newRest);
    onAddToast({
      type: 'success',
      title: '已新增私房美食',
      message: `【${newRest.name}】已加入轉盤與訂餐清單中！`
    });

    setIsAddRestModalOpen(false);
    setNewRestName('');
    setNewRestTag('');
    setNewRestPhone('');
    setNewRestRec('');
  };

  // Submit Order Item
  const handleAddOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderItemName.trim()) {
      onAddToast({
        type: 'warning',
        title: '請輸入餐點名稱',
        message: '請填寫欲訂購之餐點名稱。'
      });
      return;
    }

    onAddOrderItem({
      empId: orderEmpId,
      itemName: orderItemName.trim(),
      price: Number(orderPrice) || 0,
      note: orderNote.trim()
    });

    soundManager.playClick();
    setOrderItemName('');
    onAddToast({
      type: 'success',
      title: '已登記餐點',
      message: `已為同仁登記：${orderItemName} ($${orderPrice})`
    });
  };

  // Copy LINE text
  const handleCopyLine = () => {
    const creator = employees.find((e) => e.id === currentEmployee.id)?.name || '黃雅筑';
    const text = formatLineOrderMessage(
      winningRestaurant || selectedRestaurant,
      groupOrders,
      employees,
      `${creator} (${currentEmployee.title})`
    );

    navigator.clipboard.writeText(text);
    soundManager.playSuccessChime();

    onAddToast({
      type: 'success',
      title: '已複製 LINE 訂單格式！',
      message: '格式化文字已複製到剪貼簿，可直接至事務所 LINE 工作群組貼上發布。'
    });
  };

  // Stats
  const totalAmount = groupOrders.reduce((sum, item) => sum + item.price, 0);
  const totalCount = groupOrders.length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Mode Switcher */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold mb-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            事務所美食輪盤 & 團購點餐中心
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-sans">
            午餐與下午茶俄羅斯轉盤點餐系統
          </h2>
          <p className="text-slate-300 text-sm mt-1 max-w-xl">
            物理減速動態旋轉與 Web Audio 滾動音效，隨機抽出今日用餐店家，並提供即時團購統計與一鍵 LINE 訂單格式複製。
          </p>
        </div>

        {/* Mode switcher pills */}
        <div className="bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 flex items-center gap-1 shrink-0">
          <button
            id="btn-mode-lunch"
            onClick={() => {
              setMode('lunch');
              soundManager.playClick();
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition ${
              mode === 'lunch'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Utensils className="w-4 h-4" />
            午餐便當模式 ({restaurants.filter((r) => r.category === 'lunch').length})
          </button>

          <button
            id="btn-mode-teatime"
            onClick={() => {
              setMode('teatime');
              soundManager.playClick();
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition ${
              mode === 'teatime'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Coffee className="w-4 h-4" />
            下午茶手搖模式 ({restaurants.filter((r) => r.category === 'teatime').length})
          </button>
        </div>
      </div>

      {/* Main Grid: Roulette Wheel (Left) vs Group Order Board (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Roulette Wheel & Restaurant Selection (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <span>命運旋轉盤</span>
              <span className="text-xs text-slate-500">
                ({mode === 'lunch' ? '午餐' : '下午茶'}店家庫共 {activeRestaurants.length} 家)
              </span>
            </h3>

            <button
              id="btn-add-custom-restaurant"
              onClick={() => setIsAddRestModalOpen(true)}
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              新增私房店家
            </button>
          </div>

          {/* SVG / Canvas Wheel */}
          <div className="relative my-4 flex items-center justify-center">
            {/* Pointer / Marker at top */}
            <div className="absolute -top-3.5 z-30 flex flex-col items-center">
              <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[22px] border-t-rose-600 drop-shadow-md"></div>
            </div>

            {/* Rotating SVG Disc */}
            <div
              id="roulette-wheel-disc"
              className="w-72 h-72 sm:w-80 sm:h-80 rounded-full shadow-2xl border-4 border-slate-900 overflow-hidden relative"
              style={{
                transform: `rotate(${rotationAngle}deg)`,
                transition: isSpinning ? 'transform 3.5s cubic-bezier(0.15, 0.9, 0.25, 1)' : 'none'
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                {activeRestaurants.map((rest, index) => {
                  const count = activeRestaurants.length;
                  const sliceAngle = 360 / count;
                  const startAngle = index * sliceAngle;
                  const endAngle = (index + 1) * sliceAngle;

                  // Coordinates calculation
                  const x1 = 50 + 50 * Math.cos((Math.PI * (startAngle - 90)) / 180);
                  const y1 = 50 + 50 * Math.sin((Math.PI * (startAngle - 90)) / 180);
                  const x2 = 50 + 50 * Math.cos((Math.PI * (endAngle - 90)) / 180);
                  const y2 = 50 + 50 * Math.sin((Math.PI * (endAngle - 90)) / 180);

                  const largeArc = sliceAngle > 180 ? 1 : 0;
                  const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;

                  // Text angle
                  const textAngle = startAngle + sliceAngle / 2;

                  return (
                    <g key={rest.id}>
                      <path
                        d={pathData}
                        fill={sliceColors[index % sliceColors.length]}
                        stroke="#0f172a"
                        strokeWidth="0.8"
                      />
                      <g transform={`rotate(${textAngle} 50 50)`}>
                        <text
                          x="50"
                          y="18"
                          fill="#ffffff"
                          fontSize={count > 6 ? '3.2' : '3.8'}
                          fontWeight="bold"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          style={{
                            textShadow: '0 1px 2px rgba(0,0,0,0.8)'
                          }}
                        >
                          {rest.name.length > 7 ? rest.name.slice(0, 6) + '..' : rest.name}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>

              {/* Center Hub */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-14 h-14 rounded-full bg-slate-900 text-amber-400 border-4 border-amber-500 shadow-xl flex items-center justify-center font-black text-xs">
                  YANG
                </div>
              </div>
            </div>
          </div>

          {/* Spin Trigger Button */}
          <div className="w-full mt-4 flex flex-col items-center gap-3">
            <button
              id="btn-spin-wheel"
              disabled={isSpinning}
              onClick={spinWheel}
              className={`w-full py-3.5 px-6 rounded-xl font-extrabold text-base flex items-center justify-center gap-2 shadow-lg transition transform active:scale-95 ${
                isSpinning
                  ? 'bg-slate-400 text-white cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-slate-950 shadow-amber-500/20 cursor-pointer'
              }`}
            >
              <RotateCw className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
              {isSpinning ? '命運轉盤旋轉中...' : '開始轉動命運轉盤！'}
            </button>

            {/* Currently Picked Restaurant Box */}
            {winningRestaurant && (
              <div className="w-full bg-amber-50/80 rounded-xl p-3.5 border border-amber-200 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] bg-amber-600 text-white px-1.5 py-0.2 rounded font-bold">
                      今日中選
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm truncate">
                      {winningRestaurant.name}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-600 truncate mt-0.5">
                    推薦：{winningRestaurant.recommended}
                  </p>
                </div>

                {winningRestaurant.phone && (
                  <a
                    href={`tel:${winningRestaurant.phone}`}
                    className="shrink-0 text-xs text-amber-800 bg-white border border-amber-300 px-2.5 py-1.5 rounded-lg flex items-center gap-1 hover:bg-amber-100 font-semibold"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    撥打
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Group Order Board (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div>
            {/* Header with Title & LINE copy */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-lg">團購點餐登記板</h3>
                  <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded-full font-bold">
                    開放登記中
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  目前店家：<strong className="text-slate-800">{winningRestaurant?.name || selectedRestaurant.name}</strong>
                  {winningRestaurant?.phone && ` (電話：${winningRestaurant.phone})`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="btn-copy-line-order"
                  onClick={handleCopyLine}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#06C755] hover:bg-[#05b34c] text-white shadow-sm flex items-center gap-1.5 transition cursor-pointer active:scale-95"
                >
                  <Copy className="w-4 h-4" />
                  一鍵複製 LINE 訂單格式
                </button>

                <button
                  id="btn-clear-orders"
                  onClick={onClearOrderBoard}
                  title="重置/清空點餐板"
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Order Input Form for 6 members */}
            <form onSubmit={handleAddOrder} className="bg-slate-50 rounded-xl p-4 border border-slate-200 my-4 space-y-3">
              <span className="text-xs font-bold text-slate-700 block">
                ➕ 登記點餐餐點 (選擇同仁與客製需求)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">同仁姓名</label>
                  <select
                    value={orderEmpId}
                    onChange={(e) => setOrderEmpId(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.title})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    餐點名稱 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={orderItemName}
                    onChange={(e) => setOrderItemName(e.target.value)}
                    placeholder={
                      mode === 'lunch'
                        ? '如：招牌厚切排骨飯、酥皮雞腿便當...'
                        : '如：四季春珍波椰、焙烏龍茶凍奶...'
                    }
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">單價 (NT$)</label>
                  <input
                    type="number"
                    min="0"
                    value={orderPrice}
                    onChange={(e) => setOrderPrice(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    客製備註 (如：飯少、不加香菜、微糖微冰、辣醬另附)
                  </label>
                  <input
                    type="text"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="正常、去冰微糖、不要蔥花..."
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-sm transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  加入點單
                </button>
              </div>
            </form>

            {/* Order Items Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-64 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] font-semibold sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">序</th>
                    <th className="py-2.5 px-3">同仁</th>
                    <th className="py-2.5 px-3">餐點名稱</th>
                    <th className="py-2.5 px-3">備註要求</th>
                    <th className="py-2.5 px-3 text-right">金額</th>
                    <th className="py-2.5 px-3 text-center">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {groupOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        目前尚無人登記餐點，請由上方表單加入！
                      </td>
                    </tr>
                  ) : (
                    groupOrders.map((order, idx) => {
                      const emp = employees.find((e) => e.id === order.empId);

                      return (
                        <tr key={order.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                          <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <img
                                src={emp?.avatar}
                                alt=""
                                className="w-5 h-5 rounded-full object-cover"
                              />
                              <span>{emp?.name}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-slate-800">{order.itemName}</td>
                          <td className="py-2.5 px-3 text-slate-500">
                            {order.note ? (
                              <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[11px]">
                                {order.note}
                              </span>
                            ) : (
                              '--'
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            ${order.price}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              onClick={() => onDeleteOrderItem(order.id)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded transition"
                              title="刪除此餐點"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Summary Totals */}
          <div className="bg-slate-900 text-white rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-xs text-slate-400 block">總計份數</span>
                <span className="text-xl font-bold font-mono text-amber-400">{totalCount} 份</span>
              </div>
              <div className="h-8 w-px bg-slate-700"></div>
              <div>
                <span className="text-xs text-slate-400 block">應付總金額</span>
                <span className="text-2xl font-bold font-mono text-emerald-400">
                  ${totalAmount.toLocaleString()} 元
                </span>
              </div>
            </div>

            <button
              onClick={handleCopyLine}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg transition shadow flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              發送/複製訂單
            </button>
          </div>
        </div>
      </div>

      {/* Add Custom Restaurant Modal */}
      {isAddRestModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base">新增私房店家至轉盤</h3>
              </div>
              <button
                onClick={() => setIsAddRestModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRestaurant} className="p-6 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  店家名稱 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={newRestName}
                  onChange={(e) => setNewRestName(e.target.value)}
                  placeholder="如：忠孝東路排骨、五十嵐二店..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-sm text-slate-800"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">分類標籤</label>
                  <input
                    type="text"
                    value={newRestTag}
                    onChange={(e) => setNewRestTag(e.target.value)}
                    placeholder="如：傳統便當、鮮奶茶..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">預估均價</label>
                  <input
                    type="text"
                    value={newRestPrice}
                    onChange={(e) => setNewRestPrice(e.target.value)}
                    placeholder="$100-$150"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">外送/訂餐電話</label>
                <input
                  type="text"
                  value={newRestPhone}
                  onChange={(e) => setNewRestPhone(e.target.value)}
                  placeholder="02-2700-XXXX"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">招牌推薦餐點</label>
                <input
                  type="text"
                  value={newRestRec}
                  onChange={(e) => setNewRestRec(e.target.value)}
                  placeholder="如：招牌排骨飯、珍珠鮮奶茶"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddRestModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg font-semibold text-slate-600 hover:bg-slate-100"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg font-bold bg-amber-600 hover:bg-amber-700 text-white shadow"
                >
                  加入轉盤清單
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

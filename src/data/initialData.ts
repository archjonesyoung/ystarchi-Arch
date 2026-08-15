import { Employee, AttendanceRecord, LeaveRequest, OvertimeRequest, RestaurantOption, GroupOrderItem } from '../types';

export const EMPLOYEES: Employee[] = [
  {
    id: 1,
    name: '楊士騰',
    englishName: 'Shih-Teng Yang',
    title: '主持建築師',
    dept: '事務所主持室',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    email: 'st.yang@yang-arch.tw',
    phone: '0912-345-678',
    ext: '101',
    role: 'supervisor',
    annualLeaveQuota: 21,
    annualLeaveUsed: 16,
    personalLeaveUsed: 0,
    sickLeaveUsed: 0,
    joinedDate: '2015-03-01',
    specialty: '總體規劃、都更審查、概念設計、合約簽署'
  },
  {
    id: 2,
    name: '林柏宇',
    englishName: 'Po-Yu Lin',
    title: '專案建築師',
    dept: '專案設計一部',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    email: 'by.lin@yang-arch.tw',
    phone: '0928-112-334',
    ext: '201',
    role: 'staff',
    annualLeaveQuota: 14,
    annualLeaveUsed: 24,
    personalLeaveUsed: 8,
    sickLeaveUsed: 8,
    joinedDate: '2019-07-15',
    specialty: '建照申請、法規檢討、都審簡報、施工圖繪製'
  },
  {
    id: 3,
    name: '陳思妤',
    englishName: 'Szu-Yu Chen',
    title: '工程專員',
    dept: '工務監造部',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
    email: 'sy.chen@yang-arch.tw',
    phone: '0933-556-778',
    ext: '202',
    role: 'staff',
    annualLeaveQuota: 10,
    annualLeaveUsed: 16,
    personalLeaveUsed: 4,
    sickLeaveUsed: 16,
    joinedDate: '2021-02-20',
    specialty: '工地現勘、施工監造、材料會驗、結構套繪'
  },
  {
    id: 4,
    name: '張哲豪',
    englishName: 'Che-Hao Chang',
    title: '3D繪圖師',
    dept: '數位科技與渲染組',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
    email: 'ch.chang@yang-arch.tw',
    phone: '0955-889-123',
    ext: '203',
    role: 'staff',
    annualLeaveQuota: 7,
    annualLeaveUsed: 8,
    personalLeaveUsed: 0,
    sickLeaveUsed: 8,
    joinedDate: '2023-04-10',
    specialty: 'Rhino/Grasshopper、Lumion渲染、建築動畫、VR模擬'
  },
  {
    id: 5,
    name: '黃雅筑',
    englishName: 'Ya-Chu Huang',
    title: '行政專員',
    dept: '行政總務與會計組',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&auto=format&fit=crop&q=80',
    email: 'yc.huang@yang-arch.tw',
    phone: '0966-223-445',
    ext: '102',
    role: 'staff',
    annualLeaveQuota: 10,
    annualLeaveUsed: 16,
    personalLeaveUsed: 0,
    sickLeaveUsed: 0,
    joinedDate: '2022-09-01',
    specialty: '總務採購、人事考勤、公文收發、零用金請款'
  },
  {
    id: 6,
    name: '許廷瑞',
    englishName: 'Ting-Jui Hsu',
    title: '設計助理',
    dept: '專案設計二部',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop&q=80',
    email: 'tr.hsu@yang-arch.tw',
    phone: '0977-990-112',
    ext: '204',
    role: 'staff',
    annualLeaveQuota: 3,
    annualLeaveUsed: 0,
    personalLeaveUsed: 0,
    sickLeaveUsed: 0,
    joinedDate: '2024-01-02',
    specialty: '實體模型製作、平立面著色、建材樣板整理'
  }
];

export const INITIAL_RESTAURANTS: RestaurantOption[] = [
  // 午餐類
  {
    id: 'rest-1',
    name: '鼎珍排骨便當',
    category: 'lunch',
    tag: '現炸排骨/雞腿便當',
    rating: 4.8,
    avgPrice: '$110-$140',
    recommended: '招牌厚切排骨飯、酥皮大雞腿飯',
    phone: '02-2701-8899'
  },
  {
    id: 'rest-2',
    name: '八方雲集 (復興南店)',
    category: 'lunch',
    tag: '招牌鍋貼/水餃/酸辣湯',
    rating: 4.5,
    avgPrice: '$80-$120',
    recommended: '招牌鍋貼 10 顆 + 旗魚丸湯',
    phone: '02-2705-1234'
  },
  {
    id: 'rest-3',
    name: '梁社漢排骨 (大安店)',
    category: 'lunch',
    tag: '兩星主廚精緻便當',
    rating: 4.6,
    avgPrice: '$120-$160',
    recommended: '炸紅糟肉便當、椒麻雞塊飯',
    phone: '02-2708-5678'
  },
  {
    id: 'rest-4',
    name: '金仙魯肉飯',
    category: 'lunch',
    tag: '古早味蝦捲/魯肉飯',
    rating: 4.7,
    avgPrice: '$100-$135',
    recommended: '炸蝦捲特餐、極品黑金魯肉飯',
    phone: '02-2703-4455'
  },
  {
    id: 'rest-5',
    name: '池上木片便當',
    category: 'lunch',
    tag: '池上米木片香排骨',
    rating: 4.4,
    avgPrice: '$95-$130',
    recommended: '正宗池上招牌飯、鐵路排骨飯',
    phone: '02-2706-9900'
  },
  {
    id: 'rest-6',
    name: '大戶屋 (日式定食)',
    category: 'lunch',
    tag: '日式炭烤魚/黑醋雞肉',
    rating: 4.9,
    avgPrice: '$280-$360',
    recommended: '炭烤鯖魚定食、雞肉蔬菜燴黑醋醬',
    phone: '02-2709-3322'
  },
  {
    id: 'rest-7',
    name: '健康波奇 Poke Bowl',
    category: 'lunch',
    tag: '低卡高蛋白/生魚藜麥',
    rating: 4.7,
    avgPrice: '$160-$220',
    recommended: '炙燒鮭魚舒肥雞雙拼波奇',
    phone: '02-2707-1122'
  },

  // 下午茶手搖類
  {
    id: 'rest-tea-1',
    name: '50嵐 (大安旗艦店)',
    category: 'teatime',
    tag: '四季春/波霸奶茶/1號',
    rating: 4.6,
    avgPrice: '$45-$70',
    recommended: '四季春珍波椰 (1號)、紅茶拿鐵',
    phone: '02-2701-5050'
  },
  {
    id: 'rest-tea-2',
    name: '得正 #OOLONG TEA',
    category: 'teatime',
    tag: '春烏龍/芝士奶蓋/焙烏龍',
    rating: 4.8,
    avgPrice: '$40-$65',
    recommended: '焙烏龍茶凍奶、芝士奶蓋春烏龍',
    phone: '02-2703-0011'
  },
  {
    id: 'rest-tea-3',
    name: '迷客夏 Milksha',
    category: 'teatime',
    tag: '綠光牧場純鮮奶/芋頭',
    rating: 4.7,
    avgPrice: '$55-$85',
    recommended: '大甲芋頭鮮奶、伯爵紅茶拿鐵',
    phone: '02-2708-9988'
  },
  {
    id: 'rest-tea-4',
    name: '麻古茶坊 MACU',
    category: 'teatime',
    tag: '芝芝芒芒/楊枝甘露/金萱',
    rating: 4.8,
    avgPrice: '$40-$95',
    recommended: '高山金萱茶 + 雙Q、芝芝芒果',
    phone: '02-2704-6677'
  },
  {
    id: 'rest-tea-5',
    name: '可不可熟成紅茶',
    category: 'teatime',
    tag: '熟成紅茶/胭脂紅茶/冷露',
    rating: 4.6,
    avgPrice: '$40-$65',
    recommended: '熟成歐蕾 + 白玉珍珠、胭脂紅茶',
    phone: '02-2702-8811'
  },
  {
    id: 'rest-tea-6',
    name: '春芳號 (地瓜珍珠)',
    category: 'teatime',
    tag: '紫薯珍珠鮮奶/玉荷青蘆薈',
    rating: 4.5,
    avgPrice: '$50-$80',
    recommended: '玉荷青蘆薈蜜、地瓜珍珠鮮奶',
    phone: '02-2705-7799'
  }
];

export const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'LR-20260812-001',
    empId: 2, // 林柏宇
    leaveType: '特休',
    startDate: '2026-08-18',
    endDate: '2026-08-18',
    startTime: '09:00',
    endTime: '18:00',
    hours: 8,
    reason: '家中有私人事務需處理，全天請特休。已將「台中捷運聯開案」初步排審圖面交由陳思妤代理。',
    status: '待審核',
    agentId: 3, // 陳思妤
    appliedAt: '2026-08-14 10:15'
  },
  {
    id: 'LR-20260814-002',
    empId: 4, // 張哲豪
    leaveType: '事假',
    startDate: '2026-08-19',
    endDate: '2026-08-19',
    startTime: '14:00',
    endTime: '18:00',
    hours: 4,
    reason: '下午前往市府建管處陪同業主辦理土地使用變更公聽會與相關證照換發手續。',
    status: '待審核',
    agentId: 6, // 許廷瑞
    appliedAt: '2026-08-14 11:30'
  },
  {
    id: 'LR-20260805-003',
    empId: 3, // 陳思妤
    leaveType: '公假',
    startDate: '2026-08-08',
    endDate: '2026-08-08',
    startTime: '09:00',
    endTime: '18:00',
    hours: 8,
    reason: '配合竹北集合住宅案結構耐震標章第2次專家委員會現勘與抽樣會驗。',
    status: '已核准',
    agentId: 2,
    appliedAt: '2026-08-05 09:30',
    approverName: '楊士騰',
    approvalTime: '2026-08-05 14:20',
    approvalComment: '同意公假，請務必備妥當日會驗照片與技師簽署記錄表。'
  }
];

export const INITIAL_OVERTIME_REQUESTS: OvertimeRequest[] = [
  {
    id: 'OT-20260814-001',
    empId: 2, // 林柏宇
    date: '2026-08-14',
    startTime: '18:00',
    endTime: '21:30',
    hours: 3.5,
    type: 'weekday',
    payType: 'pay',
    project: '【竹北水岸住宅大樓新建工程】都審幹事會回覆圖說補件',
    reason: '配合市府都市設計審議委員會下週一第一會期審查，需於今日完成停車位法規修正及立面開口率檢討圖冊送印。',
    status: '待審核',
    appliedAt: '2026-08-14 17:10'
  },
  {
    id: 'OT-20260813-002',
    empId: 4, // 張哲豪
    date: '2026-08-13',
    startTime: '18:00',
    endTime: '21:00',
    hours: 3.0,
    type: 'weekday',
    payType: 'comp',
    project: '【陽明山私人別墅招待所】業主董事會決策 8K 渲染短片製作',
    reason: '夜景光影模擬運算與 3D 鏡頭轉場算圖，需即時調色並輸出供明日建築師向業主彙報。',
    status: '待審核',
    appliedAt: '2026-08-13 17:40'
  },
  {
    id: 'OT-20260810-003',
    empId: 3, // 陳思妤
    date: '2026-08-09',
    startTime: '09:00',
    endTime: '17:00',
    hours: 7.0,
    type: 'weekend',
    payType: 'comp',
    project: '【台中高鐵特區商辦案】假日緊急連續壁灌漿深開挖安全監測',
    reason: '因應颱風過後地下水水位變動，現場會同土木技師進行安全觀測點讀數量測與支撐應變數據核算。',
    status: '已核准',
    appliedAt: '2026-08-08 16:30',
    approverName: '楊士騰',
    approvalTime: '2026-08-08 17:00',
    approvalComment: '工區安全第一，同意假日加班轉補休 7 小時。'
  }
];

export const INITIAL_GROUP_ORDER: GroupOrderItem[] = [
  {
    id: 'ord-1',
    empId: 1,
    itemName: '招牌厚切排骨飯',
    price: 110,
    note: '飯少、辣蘿蔔乾另外放',
    createdAt: '11:15'
  },
  {
    id: 'ord-2',
    empId: 2,
    itemName: '酥皮大雞腿飯',
    price: 125,
    note: '加飯、不要酸菜',
    createdAt: '11:18'
  },
  {
    id: 'ord-3',
    empId: 3,
    itemName: '香煎鯖魚便當',
    price: 115,
    note: '菜多、不要滷汁',
    createdAt: '11:20'
  },
  {
    id: 'ord-4',
    empId: 5,
    itemName: '招牌厚切排骨飯',
    price: 110,
    note: '正常',
    createdAt: '11:25'
  }
];

// Helper to generate today's initial attendance records
export function getInitialAttendanceRecords(): AttendanceRecord[] {
  const today = '2026-08-14';
  return [
    {
      id: 'att-1-today',
      empId: 1, // 楊士騰 (主持建築師)
      date: today,
      clockIn: '08:48:22',
      clockOut: null,
      status: '已上班',
      workHours: 0,
      overtimeHours: 0,
      isLate: false,
      lateMinutes: 0,
      note: '08:48 準時抵達事務所主持早會'
    },
    {
      id: 'att-2-today',
      empId: 2, // 林柏宇 (專案建築師)
      date: today,
      clockIn: '08:55:40',
      clockOut: null,
      status: '已上班',
      workHours: 0,
      overtimeHours: 0,
      isLate: false,
      lateMinutes: 0,
      note: '08:55 打卡正常'
    },
    {
      id: 'att-3-today',
      empId: 3, // 陳思妤 (工程專員)
      date: today,
      clockIn: '09:12:15',
      clockOut: null,
      status: '遲到上班',
      workHours: 0,
      overtimeHours: 0,
      isLate: true,
      lateMinutes: 12,
      note: '建國高架道路突發事故塞車，遲到 12 分鐘'
    },
    {
      id: 'att-4-today',
      empId: 4, // 張哲豪 (3D繪圖師)
      date: today,
      clockIn: null,
      clockOut: null,
      status: '未打卡',
      workHours: 0,
      overtimeHours: 0,
      isLate: false,
      lateMinutes: 0,
      note: '等待打卡中'
    },
    {
      id: 'att-5-today',
      empId: 5, // 黃雅筑 (行政專員)
      date: today,
      clockIn: '08:42:10',
      clockOut: null,
      status: '已上班',
      workHours: 0,
      overtimeHours: 0,
      isLate: false,
      lateMinutes: 0,
      note: '08:42 提前到辦公室開機、準備例行行政工作'
    },
    {
      id: 'att-6-today',
      empId: 6, // 許廷瑞 (設計助理)
      date: today,
      clockIn: null,
      clockOut: null,
      status: '請假中',
      workHours: 0,
      overtimeHours: 0,
      isLate: false,
      lateMinutes: 0,
      note: '今日特休 (全天) - 代理人：林柏宇'
    }
  ];
}

// Generate historical monthly records for August 2026 demo
export function getHistoricalAttendanceRecords(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [...getInitialAttendanceRecords()];
  const dates = [
    '2026-08-03', '2026-08-04', '2026-08-05', '2026-08-06', '2026-08-07',
    '2026-08-10', '2026-08-11', '2026-08-12', '2026-08-13'
  ];

  dates.forEach((d) => {
    EMPLOYEES.forEach((emp) => {
      // simulate realistic past records
      const isLateRandom = emp.id === 2 && d === '2026-08-04';
      const clockIn = isLateRandom ? '09:14:02' : '08:50:30';
      const isOvertimeDay = (emp.id === 2 || emp.id === 4) && (d === '2026-08-11' || d === '2026-08-12');
      const clockOut = isOvertimeDay ? '21:00:00' : '18:05:00';
      const workHours = isOvertimeDay ? 11 : 8;
      const overtimeHours = isOvertimeDay ? 3 : 0;

      records.push({
        id: `att-${emp.id}-${d}`,
        empId: emp.id,
        date: d,
        clockIn,
        clockOut,
        status: '已下班',
        workHours,
        overtimeHours,
        isLate: isLateRandom,
        lateMinutes: isLateRandom ? 14 : 0,
        note: isOvertimeDay ? '專案加班趕圖' : '正常考勤'
      });
    });
  });

  return records;
}

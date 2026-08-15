import { Employee, AttendanceRecord, LeaveRequest, OvertimeRequest, RestaurantOption, GroupOrderItem, Project, KanbanTask } from '../types';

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

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'PRJ-2026-01',
    code: 'ZB-2026-A',
    name: '竹北光明段精品住宅新建工程',
    category: '住宅新建',
    stage: '執照請領',
    client: '豐邑建設股份有限公司',
    location: '新竹縣竹北市光明六路東二段',
    leadId: 2, // 林柏宇
    memberIds: [1, 2, 4, 6],
    startDate: '2026-03-01',
    deadline: '2026-11-30',
    progress: 68,
    color: '#f59e0b', // amber
    description: '地上 15 層、地下 3 層之集合住宅新建工程，總樓地板面積約 4,200 坪，注重現代極簡外觀與智慧綠建築標章取得。'
  },
  {
    id: 'PRJ-2026-02',
    code: 'HC-2026-B',
    name: '新竹高鐵特區旗艦商辦大樓',
    category: '商業辦公',
    stage: '細部設計',
    client: '聯發資產開發',
    location: '新竹縣竹北市高鐵七路',
    leadId: 1, // 楊士騰
    memberIds: [1, 2, 3, 4],
    startDate: '2026-01-15',
    deadline: '2027-04-30',
    progress: 45,
    color: '#3b82f6', // blue
    description: '複合式頂級商辦總部，包含無柱式大跨距辦公空間、雙層挑高迎賓大廳、LEED 金級節能認證評估。'
  },
  {
    id: 'PRJ-2026-03',
    code: 'QP-2026-C',
    name: '青埔生態景觀別墅規劃案',
    category: '景觀規劃',
    stage: '概念方案',
    client: '晨光置地開發',
    location: '桃園市中壢區青芝段',
    leadId: 6, // 許廷瑞
    memberIds: [1, 4, 6],
    startDate: '2026-06-01',
    deadline: '2026-12-31',
    progress: 25,
    color: '#10b981', // emerald
    description: '20 戶獨棟水岸生態景觀住宅聚落，結合風向模擬通風天井與雨水回收系統。'
  },
  {
    id: 'PRJ-2026-04',
    code: 'NG-2026-D',
    name: '南港生技園區三期廠辦改裝工程',
    category: '室內裝修',
    stage: '施工監造',
    client: '國鼎生技研發中心',
    location: '台北市南港區園區街',
    leadId: 3, // 陳思妤
    memberIds: [1, 3],
    startDate: '2025-10-01',
    deadline: '2026-09-30',
    progress: 82,
    color: '#8b5cf6', // purple
    description: '無塵室廠房與高階研發實驗室室內構造整建，配合機電消防管線大排程套繪與每週監造會驗。'
  }
];

export const INITIAL_KANBAN_TASKS: KanbanTask[] = [
  {
    id: 'TSK-101',
    projectId: 'PRJ-2026-01',
    title: '建管處掛件前法規檢討報告與日照權分析',
    description: '需完成建築技術規則最新日照檢討圖說，並配合日照陰影動畫輸出，送都委會核備。',
    status: 'in_progress',
    priority: 'urgent',
    stageTag: '法規檢討',
    assigneeId: 2, // 林柏宇
    dueDate: '2026-08-18',
    estimatedHours: 16,
    spentHours: 10,
    subtasks: [
      { id: 'sub-1', title: '鄰地日照陰影計算模型建置', completed: true },
      { id: 'sub-2', title: '日照圖說出圖與面積核算', completed: true },
      { id: 'sub-3', title: '法規自主檢核表用印', completed: false }
    ],
    createdAt: '2026-08-10'
  },
  {
    id: 'TSK-102',
    projectId: 'PRJ-2026-01',
    title: '立面金屬格柵節點細部大樣圖繪製',
    description: '西向外牆鋁格柵遮陽系統 1:10 施工大樣圖，包含結構預埋件與排水坡度。',
    status: 'todo',
    priority: 'high',
    stageTag: '施工圖繪製',
    assigneeId: 6, // 許廷瑞
    dueDate: '2026-08-22',
    estimatedHours: 12,
    spentHours: 0,
    subtasks: [
      { id: 'sub-4', title: '確認廠商格柵斷面型號', completed: false },
      { id: 'sub-5', title: '繪製縱剖面防水節點', completed: false }
    ],
    createdAt: '2026-08-12'
  },
  {
    id: 'TSK-103',
    projectId: 'PRJ-2026-01',
    title: '建照申請圖說最後出圖裝訂與用印',
    description: 'A1 曬圖一式五份，含平立剖面圖及綠建築專章，準備至建管科臨櫃掛件。',
    status: 'backlog',
    priority: 'medium',
    stageTag: '請照圖說',
    assigneeId: 5, // 黃雅筑
    dueDate: '2026-08-28',
    estimatedHours: 6,
    spentHours: 0,
    subtasks: [
      { id: 'sub-6', title: '圖紙輸出與折圖', completed: false },
      { id: 'sub-7', title: '主持建築師大小章蓋印', completed: false }
    ],
    createdAt: '2026-08-14'
  },
  {
    id: 'TSK-104',
    projectId: 'PRJ-2026-01',
    title: '都設審議會簡報排版與 3D 鳥瞰透視圖渲染',
    description: '完成晨景與夜間燈光計畫透視圖 4 張，並製作 16:9 Keynote 簡報檔。',
    status: 'done',
    priority: 'high',
    stageTag: '3D渲染/模型',
    assigneeId: 4, // 張哲豪
    dueDate: '2026-08-12',
    estimatedHours: 20,
    spentHours: 18,
    subtasks: [
      { id: 'sub-8', title: 'Lumion 場景燈光材質調整', completed: true },
      { id: 'sub-9', title: '高解析度 4K 渲染出圖', completed: true },
      { id: 'sub-10', title: 'Photoshop 後製配景植栽', completed: true }
    ],
    createdAt: '2026-08-04',
    completedAt: '2026-08-12'
  },
  {
    id: 'TSK-201',
    projectId: 'PRJ-2026-02',
    title: '高鐵商辦帷幕牆風雨試驗規格書與結構計算整合',
    description: '配合帷幕顧問技師審查風壓受力計算書，並確認無柱挑空大廳之結構應力。',
    status: 'review',
    priority: 'urgent',
    stageTag: '結構機電整合',
    assigneeId: 1, // 楊士騰
    dueDate: '2026-08-17',
    estimatedHours: 14,
    spentHours: 12,
    subtasks: [
      { id: 'sub-11', title: '結構技師計算書簽認', completed: true },
      { id: 'sub-12', title: '帷幕牆抗風壓報告審查', completed: true },
      { id: 'sub-13', title: '主持人最終覆核簽章', completed: false }
    ],
    createdAt: '2026-08-08'
  },
  {
    id: 'TSK-202',
    projectId: 'PRJ-2026-02',
    title: '地下室連續壁開挖階段施工圖與停車動線檢討',
    description: 'B1-B3 停車位無障礙動線、車道淨高 2.3M 與排煙風管套繪衝突排除。',
    status: 'in_progress',
    priority: 'high',
    stageTag: '施工圖繪製',
    assigneeId: 2, // 林柏宇
    dueDate: '2026-08-20',
    estimatedHours: 18,
    spentHours: 8,
    subtasks: [
      { id: 'sub-14', title: 'B1 機車與裝卸車位配置檢討', completed: true },
      { id: 'sub-15', title: '梁底風管與消防撒水管高程套繪', completed: false },
      { id: 'sub-16', title: '無障礙電梯昇降路淨尺寸複核', completed: false }
    ],
    createdAt: '2026-08-11'
  },
  {
    id: 'TSK-203',
    projectId: 'PRJ-2026-02',
    title: '聯發資產董事會專案進度簡報與 VR 沉浸體驗製作',
    description: '建立 1F 挑高迎賓大廳之 VR 沉浸式全景漫遊，供業主高層體驗空間比例。',
    status: 'in_progress',
    priority: 'medium',
    stageTag: '業主簡報',
    assigneeId: 4, // 張哲豪
    dueDate: '2026-08-25',
    estimatedHours: 24,
    spentHours: 14,
    subtasks: [
      { id: 'sub-17', title: '匯入 Enscape 互動全景', completed: true },
      { id: 'sub-18', title: '設定材質切換互動熱點', completed: false },
      { id: 'sub-19', title: '簡報 PPT 彙整製作', completed: false }
    ],
    createdAt: '2026-08-09'
  },
  {
    id: 'TSK-301',
    projectId: 'PRJ-2026-03',
    title: '青埔別墅基地環境風場模擬與微氣候分析',
    description: '利用 CFD 軟體模擬夏季西南季風與冬季東北季風對 20 戶別墅群之風壓分佈。',
    status: 'todo',
    priority: 'medium',
    stageTag: '方案設計',
    assigneeId: 6, // 許廷瑞
    dueDate: '2026-08-26',
    estimatedHours: 10,
    spentHours: 2,
    subtasks: [
      { id: 'sub-20', title: '基地量體 3D 粗模建立', completed: true },
      { id: 'sub-21', title: '流體力學風速向量圖運算', completed: false }
    ],
    createdAt: '2026-08-13'
  },
  {
    id: 'TSK-302',
    projectId: 'PRJ-2026-03',
    title: '景觀水岸配置與原生喬木植栽計畫構想',
    description: '規劃中央生態景觀水池、誘鳥誘蝶原生樹種配置，並試算透水率指標。',
    status: 'backlog',
    priority: 'low',
    stageTag: '方案設計',
    assigneeId: 6, // 許廷瑞
    dueDate: '2026-09-05',
    estimatedHours: 16,
    spentHours: 0,
    subtasks: [
      { id: 'sub-22', title: '植栽清單與四季開花時序表', completed: false },
      { id: 'sub-23', title: '基地綠覆率計算', completed: false }
    ],
    createdAt: '2026-08-15'
  },
  {
    id: 'TSK-401',
    projectId: 'PRJ-2026-04',
    title: '南港廠辦 3F 無塵室防火隔間灌漿與結構抗震現場監造',
    description: '至南港工地進行第 18 次監造會驗，查驗防火填塞材料進場證明與出廠試驗報告。',
    status: 'in_progress',
    priority: 'urgent',
    stageTag: '現勘監造',
    assigneeId: 3, // 陳思妤
    dueDate: '2026-08-16',
    estimatedHours: 8,
    spentHours: 6,
    subtasks: [
      { id: 'sub-24', title: '現場拍照存證與監造日誌填寫', completed: true },
      { id: 'sub-25', title: '材料出廠證明及防火時效報告審查', completed: true },
      { id: 'sub-26', title: '營造廠自主檢查表用印歸檔', completed: false }
    ],
    createdAt: '2026-08-12'
  },
  {
    id: 'TSK-402',
    projectId: 'PRJ-2026-04',
    title: '機電與消防系統管線穿樑補強監造報告書',
    description: '彙整水電消防技師現場查驗記錄，完成送主管機關查驗用之監造安全報告書。',
    status: 'review',
    priority: 'high',
    stageTag: '現勘監造',
    assigneeId: 3, // 陳思妤
    dueDate: '2026-08-19',
    estimatedHours: 12,
    spentHours: 10,
    subtasks: [
      { id: 'sub-27', title: '管線套通樑位照片排版', completed: true },
      { id: 'sub-28', title: '結構技師補強簽署圖面附冊', completed: true },
      { id: 'sub-29', title: '事務所主持建築師簽核', completed: false }
    ],
    createdAt: '2026-08-07'
  },
  {
    id: 'TSK-403',
    projectId: 'PRJ-2026-04',
    title: '第 2 期工程款計價單審查與工項進度查核',
    description: '核對營造廠實做數量與工程預算合約單價，確認估驗請款金額是否符合進度。',
    status: 'done',
    priority: 'medium',
    stageTag: '預算標單',
    assigneeId: 5, // 黃雅筑
    dueDate: '2026-08-10',
    estimatedHours: 6,
    spentHours: 6,
    subtasks: [
      { id: 'sub-30', title: '數量計算書複核', completed: true },
      { id: 'sub-31', title: '請款單據用印送業主審查', completed: true }
    ],
    createdAt: '2026-08-02',
    completedAt: '2026-08-10'
  }
];


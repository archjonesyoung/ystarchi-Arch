import { GoogleCalendarEvent } from '../types';
import { getAccessToken, clearAccessToken } from './googleAuth';

const GOOGLE_CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

// Default mock office events for Yang Architects when offline or previewing before OAuth connect
export const SAMPLE_OFFICE_EVENTS: GoogleCalendarEvent[] = [
  {
    id: 'evt-sample-1',
    summary: '【大安住宅案】第三次業主設計方案簡報與材質選樣',
    description: '主持建築師 楊士騰、專案建築師 林柏宇出席。\n討論外牆石材乾式工法與鋁包板細部收頭，準備 1:50 實體模型與色卡。',
    location: '事務所第一會議室 / Google Meet 線上視訊',
    start: {
      dateTime: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    end: {
      dateTime: new Date(new Date().setHours(11, 30, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    category: 'meeting',
    creator: { displayName: '楊士騰建築師', email: 'st.yang@yang-arch.tw' },
    attendees: [
      { email: 'st.yang@yang-arch.tw', displayName: '楊士騰 (主持建築師)' },
      { email: 'by.lin@yang-arch.tw', displayName: '林柏宇 (專案建築師)' }
    ]
  },
  {
    id: 'evt-sample-2',
    summary: '【南港商業大樓】都審預審委員會報告',
    description: '專案建築師 陳怡君、主持建築師 楊士騰赴台北市都發局。\n報告量體遮陰分析、開放空間綠化率 (85%) 與透水鋪面檢討。',
    location: '台北市政府都發局 602 會議室',
    start: {
      dateTime: new Date(new Date().setHours(14, 0, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    end: {
      dateTime: new Date(new Date().setHours(16, 0, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    category: 'review',
    creator: { displayName: '陳怡君', email: 'yj.chen@yang-arch.tw' },
    attendees: [
      { email: 'yj.chen@yang-arch.tw', displayName: '陳怡君' },
      { email: 'st.yang@yang-arch.tw', displayName: '楊士騰' }
    ]
  },
  {
    id: 'evt-sample-3',
    summary: '【信義辦公大樓】地下室連續壁工務會勘與鋼筋綁紮查驗',
    description: '監造建築師 趙子賢 與 結構技師、營造廠主任現場查驗。\n重點：開挖支撐安全監測讀數與壁體垂直度確認。',
    location: '信義區松仁路工程現場 B3F',
    start: {
      dateTime: new Date(new Date().setHours(15, 30, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    end: {
      dateTime: new Date(new Date().setHours(17, 30, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    category: 'inspection',
    creator: { displayName: '趙子賢', email: 'tx.zhao@yang-arch.tw' },
    attendees: [{ email: 'tx.zhao@yang-arch.tw', displayName: '趙子賢' }]
  },
  {
    id: 'evt-sample-4',
    summary: '【內湖幼兒園新建工程】建照第一次補正掛號期限',
    description: '主管建築機關要求無障礙動線淨寬及消防避難設施檢討圖說補正上傳。',
    location: '線上建管資訊系統',
    start: {
      dateTime: new Date(new Date().setHours(18, 0, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    end: {
      dateTime: new Date(new Date().setHours(18, 30, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    category: 'deadline',
    creator: { displayName: '林思妤', email: 'sy.lin@yang-arch.tw' },
    attendees: [{ email: 'sy.lin@yang-arch.tw', displayName: '林思妤' }]
  },
  {
    id: 'evt-sample-5',
    summary: '【事務所內部】週五晚間設計評圖與 BIM 模型同步檢討會',
    description: '全體設計同仁參與，檢視下週一各專案出圖清單與渲染進度。',
    location: '事務所大會議桌 (提供下午茶點心)',
    start: {
      dateTime: new Date(new Date(Date.now() + 86400000).setHours(16, 30, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    end: {
      dateTime: new Date(new Date(Date.now() + 86400000).setHours(18, 0, 0, 0)).toISOString(),
      timeZone: 'Asia/Taipei'
    },
    category: 'internal',
    creator: { displayName: '楊士騰建築師', email: 'st.yang@yang-arch.tw' }
  }
];

// Helper to determine event category
export const inferEventCategory = (
  summary: string = '',
  description: string = ''
): GoogleCalendarEvent['category'] => {
  const text = (summary + ' ' + description).toLowerCase();
  if (text.includes('會勘') || text.includes('查驗') || text.includes('工務') || text.includes('工地') || text.includes('現場')) {
    return 'inspection';
  }
  if (text.includes('審查') || text.includes('都審') || text.includes('建照') || text.includes('公聽') || text.includes('評審')) {
    return 'review';
  }
  if (text.includes('期限') || text.includes('截止') || text.includes('掛號') || text.includes('出圖') || text.includes('deadline')) {
    return 'deadline';
  }
  if (text.includes('內部') || text.includes('評圖') || text.includes('週會') || text.includes('晨會') || text.includes('全體')) {
    return 'internal';
  }
  return 'meeting';
};

/**
 * Robust check if a Google Calendar event falls on "Today" (or a given reference date)
 * Correctly parses ISO dateTime, timezone offsets, all-day date strings (YYYY-MM-DD), and multi-day spans.
 */
export const isEventOnDate = (event: GoogleCalendarEvent, targetDate: Date = new Date()): boolean => {
  const targetYear = targetDate.getFullYear();
  const targetMonth = targetDate.getMonth();
  const targetDay = targetDate.getDate();

  // Create start and end of target day in local timestamp
  const targetStartTimestamp = new Date(targetYear, targetMonth, targetDay, 0, 0, 0, 0).getTime();
  const targetEndTimestamp = new Date(targetYear, targetMonth, targetDay, 23, 59, 59, 999).getTime();

  // Parse start
  let startMs: number;
  if (event.start.dateTime) {
    startMs = new Date(event.start.dateTime).getTime();
  } else if (event.start.date) {
    // All day date like "2026-08-15"
    const [y, m, d] = event.start.date.split('-').map(Number);
    startMs = new Date(y, m - 1, d, 0, 0, 0).getTime();
  } else {
    return false;
  }

  // Parse end
  let endMs: number;
  if (event.end.dateTime) {
    endMs = new Date(event.end.dateTime).getTime();
  } else if (event.end.date) {
    const [y, m, d] = event.end.date.split('-').map(Number);
    // End date on all-day events in Google Calendar is exclusive
    endMs = new Date(y, m - 1, d, 0, 0, 0).getTime() - 1;
  } else {
    endMs = startMs + 3600000;
  }

  // Event overlaps with target day
  return startMs <= targetEndTimestamp && endMs >= targetStartTimestamp;
};

/**
 * Check if an event falls in the current week (Monday to Sunday)
 */
export const isEventInThisWeek = (event: GoogleCalendarEvent, refDate: Date = new Date()): boolean => {
  const day = refDate.getDay() || 7; // 1 (Mon) to 7 (Sun)
  const monday = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate() - day + 1, 0, 0, 0);
  const sunday = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate() - day + 7, 23, 59, 59);

  let startMs = event.start.dateTime ? new Date(event.start.dateTime).getTime() : 0;
  if (!startMs && event.start.date) {
    const [y, m, d] = event.start.date.split('-').map(Number);
    startMs = new Date(y, m - 1, d, 0, 0, 0).getTime();
  }

  return startMs >= monday.getTime() && startMs <= sunday.getTime();
};

/**
 * Format event time for display
 */
export const formatEventTimeDisplay = (event: GoogleCalendarEvent): string => {
  if (event.start.date && !event.start.dateTime) {
    return '全天行程';
  }
  if (event.start.dateTime) {
    const s = new Date(event.start.dateTime);
    const e = event.end.dateTime ? new Date(event.end.dateTime) : null;
    const startStr = s.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
    if (e) {
      const endStr = e.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
      return `${startStr} ~ ${endStr}`;
    }
    return startStr;
  }
  return '未設定時間';
};

/**
 * Generate a direct web URL to add/view an event in Google Calendar web interface
 */
export const getGoogleCalendarWebAddUrl = (event: {
  summary: string;
  description?: string;
  location?: string;
  startDateTime: string;
  endDateTime: string;
}): string => {
  const formatTime = (iso: string) => {
    return new Date(iso).toISOString().replace(/-|:|\.\d+/g, '');
  };
  const dates = `${formatTime(event.startDateTime)}/${formatTime(event.endDateTime)}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.summary,
    dates,
    details: event.description || '',
    location: event.location || ''
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

/**
 * Fetch events from user's primary Google Calendar (and secondary calendars if needed)
 */
export const fetchGoogleCalendarEvents = async (options?: {
  timeMin?: string;
  timeMax?: string;
  maxResults?: number;
}): Promise<GoogleCalendarEvent[]> => {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('尚未取得 Google 日曆授權，請點擊「登入 Google 帳號同步」以獲取日曆存取權限。');
  }

  const now = new Date();
  // Fetch a generous window: 30 days past to 60 days future
  const timeMin = options?.timeMin || new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const timeMax = options?.timeMax || new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString();
  const maxResults = options?.maxResults || 250;

  const url = `${GOOGLE_CALENDAR_API_BASE}/calendars/primary/events?singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(
    timeMin
  )}&timeMax=${encodeURIComponent(timeMax)}&maxResults=${maxResults}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    if (response.status === 401) {
      clearAccessToken();
      throw new Error('Google 授權已過期或已失效，請點擊「重新登入 Google」按鈕進行授權。');
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `無法讀取 Google 日曆 (HTTP ${response.status})`);
  }

  const data = await response.json();
  const items: any[] = data.items || [];

  return items.map((item) => ({
    id: item.id,
    summary: item.summary || '未命名行程',
    description: item.description || '',
    location: item.location || '',
    start: {
      dateTime: item.start?.dateTime,
      date: item.start?.date,
      timeZone: item.start?.timeZone
    },
    end: {
      dateTime: item.end?.dateTime,
      date: item.end?.date,
      timeZone: item.end?.timeZone
    },
    htmlLink: item.htmlLink,
    creator: item.creator,
    attendees: item.attendees || [],
    category: inferEventCategory(item.summary, item.description)
  }));
};

/**
 * Create a new event on Google Calendar
 */
export const createGoogleCalendarEvent = async (event: {
  summary: string;
  description?: string;
  location?: string;
  startDateTime: string; // ISO String
  endDateTime: string;   // ISO String
  attendeeEmails?: string[];
}): Promise<GoogleCalendarEvent> => {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('請先登入 Google 帳號以同步新增至 Google 日曆。');
  }

  const payload: any = {
    summary: event.summary,
    description: event.description || '',
    location: event.location || '',
    start: {
      dateTime: event.startDateTime,
      timeZone: 'Asia/Taipei'
    },
    end: {
      dateTime: event.endDateTime,
      timeZone: 'Asia/Taipei'
    }
  };

  if (event.attendeeEmails && event.attendeeEmails.length > 0) {
    payload.attendees = event.attendeeEmails.map((email) => ({ email }));
  }

  const response = await fetch(`${GOOGLE_CALENDAR_API_BASE}/calendars/primary/events`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    if (response.status === 401) {
      clearAccessToken();
      throw new Error('Google 授權已過期，請點擊「重新登入 Google」按鈕。');
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `建立 Google 日曆行程失敗 (HTTP ${response.status})`);
  }

  const created = await response.json();
  return {
    id: created.id,
    summary: created.summary,
    description: created.description,
    location: created.location,
    start: created.start,
    end: created.end,
    htmlLink: created.htmlLink,
    creator: created.creator,
    attendees: created.attendees,
    category: inferEventCategory(created.summary, created.description)
  };
};

/**
 * Delete event on Google Calendar
 */
export const deleteGoogleCalendarEvent = async (eventId: string): Promise<void> => {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('請先登入 Google 帳號。');
  }

  const response = await fetch(`${GOOGLE_CALENDAR_API_BASE}/calendars/primary/events/${eventId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok && response.status !== 404) {
    if (response.status === 401) {
      clearAccessToken();
      throw new Error('Google 授權已過期，請重新登入。');
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `刪除行程失敗 (HTTP ${response.status})`);
  }
};

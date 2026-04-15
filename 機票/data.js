/* ============================================================
   data.js — 模擬航班數據與目的地資料
   ============================================================ */

const DESTINATIONS = [
  { city: '東京', country: '日本', code: 'NRT', emoji: '🇯🇵' },
  { city: '大阪', country: '日本', code: 'KIX', emoji: '🇯🇵' },
  { city: '首爾', country: '韓國', code: 'ICN', emoji: '🇰🇷' },
  { city: '曼谷', country: '泰國', code: 'BKK', emoji: '🇹🇭' },
  { city: '新加坡', country: '新加坡', code: 'SIN', emoji: '🇸🇬' },
  { city: '香港', country: '香港', code: 'HKG', emoji: '🇭🇰' },
  { city: '上海', country: '中國', code: 'PVG', emoji: '🇨🇳' },
  { city: '北京', country: '中國', code: 'PEK', emoji: '🇨🇳' },
  { city: '馬尼拉', country: '菲律賓', code: 'MNL', emoji: '🇵🇭' },
  { city: '河內', country: '越南', code: 'HAN', emoji: '🇻🇳' },
  { city: '胡志明市', country: '越南', code: 'SGN', emoji: '🇻🇳' },
  { city: '吉隆坡', country: '馬來西亞', code: 'KUL', emoji: '🇲🇾' },
  { city: '峇里島', country: '印尼', code: 'DPS', emoji: '🇮🇩' },
  { city: '倫敦', country: '英國', code: 'LHR', emoji: '🇬🇧' },
  { city: '巴黎', country: '法國', code: 'CDG', emoji: '🇫🇷' },
  { city: '羅馬', country: '義大利', code: 'FCO', emoji: '🇮🇹' },
  { city: '阿姆斯特丹', country: '荷蘭', code: 'AMS', emoji: '🇳🇱' },
  { city: '法蘭克福', country: '德國', code: 'FRA', emoji: '🇩🇪' },
  { city: '紐約', country: '美國', code: 'JFK', emoji: '🇺🇸' },
  { city: '洛杉磯', country: '美國', code: 'LAX', emoji: '🇺🇸' },
  { city: '舊金山', country: '美國', code: 'SFO', emoji: '🇺🇸' },
  { city: '溫哥華', country: '加拿大', code: 'YVR', emoji: '🇨🇦' },
  { city: '雪梨', country: '澳洲', code: 'SYD', emoji: '🇦🇺' },
  { city: '墨爾本', country: '澳洲', code: 'MEL', emoji: '🇦🇺' },
  { city: '奧克蘭', country: '紐西蘭', code: 'AKL', emoji: '🇳🇿' },
  { city: '杜拜', country: '阿聯酋', code: 'DXB', emoji: '🇦🇪' },
];

const AIRLINES = [
  { name: '中華航空', code: 'CI', color: '#1a237e', shortName: 'CI' },
  { name: '長榮航空', code: 'BR', color: '#1b5e20', shortName: 'BR' },
  { name: '星宇航空', code: 'JX', color: '#4a148c', shortName: 'JX' },
  { name: '台灣虎航', code: 'IT', color: '#e65100', shortName: 'IT' },
  { name: '樂桃航空', code: 'MM', color: '#ad1457', shortName: 'MM' },
  { name: '酷航', code: 'TR', color: '#f9a825', shortName: 'TR' },
  { name: '亞洲航空', code: 'AK', color: '#b71c1c', shortName: 'AK' },
  { name: '國泰航空', code: 'CX', color: '#006747', shortName: 'CX' },
  { name: '日本航空', code: 'JL', color: '#c62828', shortName: 'JL' },
  { name: '全日空', code: 'NH', color: '#0d47a1', shortName: 'NH' },
  { name: '大韓航空', code: 'KE', color: '#0d47a1', shortName: 'KE' },
  { name: '新加坡航空', code: 'SQ', color: '#1a237e', shortName: 'SQ' },
  { name: '泰國航空', code: 'TG', color: '#4a148c', shortName: 'TG' },
  { name: '阿聯酋航空', code: 'EK', color: '#b71c1c', shortName: 'EK' },
];

// 基本價格表（台北出發，TWD 單程）
const BASE_PRICES = {
  NRT: 5200, KIX: 5500, ICN: 5800, BKK: 5000, SIN: 6500,
  HKG: 4200, PVG: 4800, PEK: 5500, MNL: 4500, HAN: 4200,
  SGN: 4500, KUL: 5200, DPS: 7200, LHR: 22000, CDG: 21000,
  FCO: 21500, AMS: 21000, FRA: 20500, JFK: 25000, LAX: 22000,
  SFO: 23000, YVR: 21000, SYD: 16000, MEL: 16500, AKL: 18000,
  DXB: 15000,
};

// 航線對應可用航空公司
const ROUTE_AIRLINES = {
  NRT: ['CI', 'BR', 'JX', 'IT', 'MM', 'JL', 'NH'],
  KIX: ['CI', 'BR', 'JX', 'IT', 'MM', 'JL'],
  ICN: ['CI', 'BR', 'JX', 'IT', 'KE'],
  BKK: ['CI', 'BR', 'JX', 'IT', 'TR', 'TG'],
  SIN: ['CI', 'BR', 'JX', 'TR', 'SQ'],
  HKG: ['CI', 'BR', 'CX', 'IT'],
  PVG: ['CI', 'BR', 'JX'],
  PEK: ['CI', 'BR'],
  MNL: ['CI', 'BR', 'IT'],
  HAN: ['CI', 'BR', 'IT'],
  SGN: ['CI', 'BR'],
  KUL: ['CI', 'BR', 'AK'],
  DPS: ['CI', 'BR', 'JX'],
  LHR: ['CI', 'BR', 'CX', 'EK'],
  CDG: ['CI', 'BR', 'CX', 'EK'],
  FCO: ['CI', 'BR', 'EK'],
  AMS: ['CI', 'BR', 'EK'],
  FRA: ['CI', 'BR', 'EK'],
  JFK: ['CI', 'BR', 'CX', 'EK'],
  LAX: ['CI', 'BR', 'CX', 'EK'],
  SFO: ['CI', 'BR', 'EK'],
  YVR: ['CI', 'BR', 'CX'],
  SYD: ['CI', 'BR', 'CX', 'SQ'],
  MEL: ['CI', 'BR', 'SQ'],
  AKL: ['CI', 'BR', 'SQ'],
  DXB: ['CI', 'BR', 'EK'],
};

// 飛行時間（小時）- 從台北出發
const FLIGHT_DURATIONS = {
  NRT: 3.5, KIX: 3, ICN: 2.5, BKK: 3.75, SIN: 4.5,
  HKG: 1.75, PVG: 2, PEK: 3.25, MNL: 2.5, HAN: 3,
  SGN: 3.5, KUL: 4.5, DPS: 5.5, LHR: 14, CDG: 13.5,
  FCO: 13, AMS: 13, FRA: 12.5, JFK: 15, LAX: 13,
  SFO: 12.5, YVR: 11, SYD: 9.5, MEL: 10, AKL: 11.5,
  DXB: 9,
};

// 月份季節性價格乘數 (1=一月, 12=十二月)
// 模擬旺季/淡季價格波動
const MONTHLY_MULTIPLIER = {
  NRT: [0.85, 0.90, 1.05, 1.15, 0.95, 0.85, 1.25, 1.20, 0.90, 0.95, 0.88, 1.30],
  KIX: [0.85, 0.90, 1.10, 1.20, 0.95, 0.85, 1.20, 1.15, 0.88, 0.95, 0.85, 1.25],
  ICN: [0.88, 0.90, 0.95, 1.10, 1.00, 0.90, 1.20, 1.15, 0.92, 1.05, 0.90, 1.20],
  BKK: [0.95, 1.00, 0.90, 0.85, 0.82, 0.80, 1.10, 1.05, 0.85, 0.90, 0.95, 1.20],
  SIN: [0.90, 0.95, 0.88, 0.85, 0.82, 0.85, 1.15, 1.10, 0.88, 0.90, 0.92, 1.20],
  HKG: [0.88, 0.95, 0.90, 0.92, 0.88, 0.85, 1.10, 1.05, 0.88, 0.92, 0.90, 1.15],
  PVG: [0.85, 1.10, 0.90, 0.95, 0.88, 0.85, 1.15, 1.10, 0.90, 1.05, 0.88, 1.10],
  PEK: [0.82, 1.10, 0.88, 0.95, 0.90, 0.88, 1.20, 1.15, 0.90, 1.10, 0.85, 1.10],
  MNL: [0.90, 0.92, 0.88, 0.95, 0.85, 0.82, 1.10, 1.05, 0.85, 0.88, 0.90, 1.15],
  HAN: [0.88, 1.05, 0.85, 0.90, 0.82, 0.80, 1.10, 1.05, 0.85, 0.88, 0.90, 1.15],
  SGN: [0.90, 1.00, 0.85, 0.88, 0.82, 0.80, 1.08, 1.05, 0.85, 0.88, 0.90, 1.15],
  KUL: [0.88, 0.92, 0.85, 0.88, 0.82, 0.80, 1.12, 1.08, 0.85, 0.88, 0.90, 1.18],
  DPS: [0.90, 0.95, 0.88, 0.92, 0.85, 0.82, 1.20, 1.25, 0.88, 0.90, 0.92, 1.25],
  LHR: [0.85, 0.88, 0.90, 0.95, 1.00, 1.10, 1.25, 1.20, 1.00, 0.92, 0.88, 1.15],
  CDG: [0.85, 0.88, 0.90, 0.95, 1.00, 1.10, 1.25, 1.20, 1.00, 0.92, 0.88, 1.15],
  FCO: [0.82, 0.85, 0.88, 0.95, 1.05, 1.15, 1.30, 1.25, 1.00, 0.90, 0.85, 1.10],
  AMS: [0.85, 0.88, 0.90, 1.00, 1.05, 1.10, 1.22, 1.18, 0.98, 0.92, 0.88, 1.12],
  FRA: [0.85, 0.88, 0.90, 0.98, 1.02, 1.08, 1.20, 1.15, 0.98, 0.92, 0.88, 1.12],
  JFK: [0.85, 0.88, 0.92, 0.98, 1.02, 1.12, 1.25, 1.20, 1.00, 0.95, 0.88, 1.18],
  LAX: [0.85, 0.88, 0.92, 0.98, 1.02, 1.10, 1.22, 1.18, 1.00, 0.95, 0.88, 1.15],
  SFO: [0.85, 0.88, 0.92, 0.98, 1.02, 1.10, 1.22, 1.18, 1.00, 0.95, 0.88, 1.15],
  YVR: [0.85, 0.88, 0.90, 0.95, 1.00, 1.10, 1.22, 1.18, 0.98, 0.92, 0.88, 1.12],
  SYD: [1.15, 1.10, 0.95, 0.90, 0.85, 0.82, 0.88, 0.85, 0.90, 0.95, 1.00, 1.20],
  MEL: [1.15, 1.10, 0.95, 0.90, 0.85, 0.82, 0.88, 0.85, 0.90, 0.95, 1.00, 1.20],
  AKL: [1.20, 1.15, 0.95, 0.88, 0.82, 0.80, 0.85, 0.82, 0.88, 0.92, 1.00, 1.25],
  DXB: [0.90, 0.92, 0.88, 0.85, 0.80, 0.78, 0.82, 0.80, 0.85, 0.90, 0.95, 1.20],
};

/**
 * 根據目的地代碼產生全年12個月的模擬價格數據
 * @param {string} destCode - 目的地機場代碼
 * @returns {number[]} 12 個月的價格陣列
 */
function generateYearlyPrices(destCode) {
  const base = BASE_PRICES[destCode] || 10000;
  const multipliers = MONTHLY_MULTIPLIER[destCode] || Array(12).fill(1);

  return multipliers.map((m, i) => {
    // 加入少量隨機波動 (±5%)
    const jitter = 0.95 + Math.random() * 0.1;
    return Math.round(base * m * jitter / 100) * 100;
  });
}

/**
 * 為特定航線和日期產生模擬航班
 * @param {string} destCode - 目的地機場代碼
 * @param {string} departDate - 出發日期
 * @param {string} tripType - 'roundtrip' | 'oneway'
 * @param {string} returnDate - 回程日期（來回時）
 * @returns {object[]} 航班列表
 */
function generateFlights(destCode, departDate, tripType, returnDate) {
  const airlineCodes = ROUTE_AIRLINES[destCode] || ['CI', 'BR'];
  const baseDuration = FLIGHT_DURATIONS[destCode] || 5;
  const basePrice = BASE_PRICES[destCode] || 10000;

  const departMonth = new Date(departDate).getMonth();
  const multipliers = MONTHLY_MULTIPLIER[destCode] || Array(12).fill(1);
  const seasonalMult = multipliers[departMonth] || 1;

  // 出發時間選項
  const departureTimes = [
    '06:30', '07:45', '08:20', '09:15', '10:00', '10:45',
    '11:30', '13:00', '14:15', '15:30', '16:45', '18:00',
    '19:30', '21:00', '22:15', '23:30'
  ];

  const flights = [];

  airlineCodes.forEach((code) => {
    const airline = AIRLINES.find((a) => a.code === code);
    if (!airline) return;

    // 每個航空公司產生 1~3 個航班
    const numFlights = 1 + Math.floor(Math.random() * 3);

    for (let i = 0; i < numFlights; i++) {
      const departTime = departureTimes[Math.floor(Math.random() * departureTimes.length)];
      const durationVariance = baseDuration + (Math.random() * 2 - 1);
      const duration = Math.max(1.5, durationVariance);

      // 計算到達時間
      const [dh, dm] = departTime.split(':').map(Number);
      const totalMinutes = dh * 60 + dm + duration * 60;
      const arrH = Math.floor(totalMinutes / 60) % 24;
      const arrM = Math.floor(totalMinutes % 60);
      const arriveTime = `${String(arrH).padStart(2, '0')}:${String(arrM).padStart(2, '0')}`;
      const nextDay = totalMinutes >= 24 * 60;

      // 價格計算
      const isLCC = ['IT', 'MM', 'TR', 'AK'].includes(code);
      const lccDiscount = isLCC ? 0.65 : 1;
      const premiumMultiplier = ['SQ', 'EK', 'JL', 'NH'].includes(code) ? 1.15 : 1;
      const timeMultiplier = dh < 7 || dh >= 22 ? 0.9 : (dh >= 8 && dh <= 11 ? 1.1 : 1);
      const jitter = 0.92 + Math.random() * 0.16;

      let price = Math.round(
        basePrice * seasonalMult * lccDiscount * premiumMultiplier * timeMultiplier * jitter / 100
      ) * 100;

      if (tripType === 'roundtrip') {
        price = Math.round(price * 1.85 / 100) * 100;
      }

      // 停靠站
      const stops = isLCC ? 0 : (duration > 8 ? (Math.random() > 0.4 ? 1 : 0) : (Math.random() > 0.8 ? 1 : 0));
      const stopText = stops === 0 ? '直飛' : `${stops} 站轉機`;

      flights.push({
        id: `${code}-${destCode}-${i}-${Date.now()}`,
        airline,
        departTime,
        arriveTime,
        nextDay,
        duration: duration.toFixed(1),
        durationText: `${Math.floor(duration)}h ${Math.round((duration % 1) * 60)}m`,
        stops,
        stopText,
        price,
        isLCC,
        destCode,
      });
    }
  });

  // 按價格排序
  flights.sort((a, b) => a.price - b.price);
  return flights;
}

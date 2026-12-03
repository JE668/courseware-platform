/**
 * 物理量推断（Quantity Inference）
 * ---------------------------------------------------------------------------
 * 铜匠课件的标签/单位命名风格：
 *   - 参数：中文语义 + 可能带单位（℃、mol/L、kΩ、mL…），或直接用物理符号做 key（U、R、C…）
 *   - 观测量：中文语义 + 末尾物理符号（如「拉力 F」「质量 m」「加速度 a」「电源电压 U」）
 * 因此推断顺序：单位 → 标签末尾符号 → 标签关键词 → key（仅当标签缺失时）
 */

export type Quantity =
  | 'accel'
  | 'force'
  | 'mass'
  | 'velocity'
  | 'time'
  | 'displacement'
  | 'work'
  | 'energy'
  | 'temperature'
  | 'pressure'
  | 'volume'
  | 'concentration'
  | 'amount'
  | 'current'
  | 'voltage'
  | 'resistance'
  | 'power'
  | 'angle'
  | 'radius'
  | 'height'
  | 'length'
  | 'frequency'
  | 'wavelength'
  | 'density'
  | 'charge'
  | 'rate'
  | 'ph'
  | 'capacitance'
  | 'fraction'
  | 'unknown';

/** 单位 → 物理量（顺序敏感：更长/更具体的单位在前） */
const UNIT_RULES: Array<[Quantity, RegExp]> = [
  ['concentration', /^(mol\s*\/\s*L|mmol\s*\/\s*L|mol\s*\*?\s*L|g\s*\/\s*L|g\s*\/\s*mL)/i],
  ['concentration', /^mol/i],
  ['wavelength', /^(nm|um|μm)/i],
  ['current', /^(mA|μA|kA|A)(?!\w)/],
  ['current', /^(kA\/m\^?2|kA\/m2)/i],
  ['voltage', /^(mV|kV|V)(?!\w)/],
  ['resistance', /^(kΩ|MΩ|Ω|ohm)/i],
  ['capacitance', /^(μF|uF|mF|pF|F)(?!\w)/],
  ['charge', /^(mC|μC|C)(?!\w)/],
  ['force', /^(kN|mN|N)(?!\w)/],
  ['pressure', /^(kPa|MPa|hPa|Pa)(?!\w)/],
  ['volume', /^(mL|ml|L|m³|m3|cm³)(?!\w)/],
  ['mass', /^(kg|mg|g|t)(?!\w)/],
  ['density', /^(g\/cm³|kg\/m³|g\/cm3|kg\/m3)/],
  ['velocity', /^(m\/s|km\/h|cm\/s)(?!\w)/],
  ['accel', /^(m\/s²|m\/s\^2|m\/s2)(?!\w)/],
  ['energy', /^(kJ|J|eV)(?!\w)/],
  ['power', /^(kW|W)(?!\w)/],
  ['frequency', /^(kHz|Hz)(?!\w)/],
  ['temperature', /^(℃|°C|K)/],
  ['angle', /^(°|deg|rad|弧度|度)/],
  ['length', /^(km|cm|mm|μm|um|nm|m)(?!\w)/],
  ['time', /^(ms|min|s|h)(?!\w)/],
  ['rate', /^滴\s*\/\s*min/i],
  ['fraction', /^%/],
  ['amount', /^个(?!\w)/],
  ['unknown', /^(kg\/t|次|滴|步|格|表|倍|相对|无量纲)$/],
];

/** 物理符号 → 物理量 */
const SYMBOL_RULES: Record<string, Quantity> = {
  F: 'force',
  m: 'mass',
  m0: 'mass',
  a: 'accel',
  v: 'velocity',
  v0: 'velocity',
  s: 'displacement',
  t: 'time',
  T: 'temperature',
  P: 'power',
  W: 'work',
  E: 'energy',
  I: 'current',
  i: 'current',
  U: 'voltage',
  R: 'resistance',
  C: 'capacitance',
  q: 'charge',
  n: 'amount',
  c: 'concentration',
  L: 'length',
  l: 'length',
  h: 'height',
  r: 'radius',
  f: 'frequency',
  p: 'pressure',
  θ: 'angle',
  λ: 'wavelength',
  ρ: 'density',
  φ: 'fraction',
  'Δp': 'pressure',
  'ΔT': 'temperature',
  'ΔV': 'volume',
  'Δn': 'amount',
};

/** 标签关键词 → 物理量 */
const LABEL_RULES: Array<[Quantity, RegExp]> = [
  ['accel', /加速度|acceleration/i],
  ['force', /拉力|推力|重力|摩擦力|压力|张力|弹力|\bforce\b|\bfriction\b/i],
  ['mass', /质量|\bmass\b/i],
  ['velocity', /速度|速率|velocity/i],
  ['time', /时间|时长|\btime\b/i],
  ['displacement', /位移|路程|距离/i],
  ['work', /做功|功\b|\bwork\b/i],
  ['energy', /能量|动能|势能|内能|\benergy\b/i],
  ['temperature', /温度|\btemperature\b/i],
  ['pressure', /压强|\bpressure\b/i],
  ['volume', /体积|容积|\bvolume\b/i],
  ['concentration', /浓度|\bconcentration\b/i],
  ['amount', /物质的量|\bmol\b/i],
  ['current', /电流|\bcurrent\b/i],
  ['voltage', /电压|电动势|\bvoltage\b/i],
  ['resistance', /电阻|\bresistance\b/i],
  ['power', /功率|\bpower\b/i],
  ['angle', /角度|倾角|转角|\bangle\b/i],
  ['radius', /半径|\bradius\b/i],
  ['height', /高度|高差/i],
  ['length', /长度|波长|\blength\b/i],
  ['frequency', /频率|\bfrequency\b/i],
  ['wavelength', /波长|wavelength/i],
  ['density', /密度|\bdensity\b/i],
  ['charge', /电荷|电量/i],
  ['rate', /速率|反应速率/i],
  ['ph', /pH/i],
  ['capacitance', /电容|\bcapacitance\b/i],
  ['fraction', /体积分数|分数|百分比|效率|利用率|产率|纯度|回收率|含量|占比/i],
];

/** 从标签中提取末尾的物理符号，如「拉力 F」「电源电压 U」「电容 C（铭牌）」 */
export function labelSymbol(label: string): string {
  const text = String(label || "").trim();
  if (!text) return "";
  const hasCjk = /[\u4e00-\u9fa5]/.test(text);
  const m = text.match(/([A-Za-zρλφθΔ][A-Za-z0-9]{0,2})(?:\s*[（(][^）)]*[）)])?\s*$/);
  if (!m) return "";
  const sym = m[1];
  // 纯记号标签（如 u_C、msd_um2）不是「中文 + 物理符号」结构，不做符号推断
  if (!hasCjk && text !== sym) return "";
  if (/^(pH|pOH|CO2|CO)$/i.test(sym)) return sym.toUpperCase() === "CO2" ? "CO2" : sym;
  return sym;
}

export function unitQuantity(unit?: string): Quantity {
  const u = String(unit || "").trim();
  if (!u) return "unknown";
  for (const [q, re] of UNIT_RULES) {
    if (re.test(u)) return q;
  }
  return "unknown";
}

export function symbolQuantity(symbol?: string): Quantity {
  if (!symbol) return "unknown";
  return SYMBOL_RULES[symbol] ?? "unknown";
}

export function labelQuantity(label: string): Quantity {
  const text = String(label || "");
  if (!text) return "unknown";
  for (const [q, re] of LABEL_RULES) {
    if (re.test(text)) return q;
  }
  return "unknown";
}

export interface QuantityHint {
  label?: string;
  unit?: string;
  key?: string;
}

/** 综合推断：单位 → 标签符号 → 标签关键词 → key（仅当标签与单位都没有信息时） */
export function inferQuantity(hint: QuantityHint): Quantity {
  const byUnit = unitQuantity(hint.unit);
  if (byUnit !== "unknown") return byUnit;
  const bySymbol = symbolQuantity(labelSymbol(hint.label || ""));
  if (bySymbol !== "unknown") return bySymbol;
  const byLabel = labelQuantity(hint.label || "");
  if (byLabel !== "unknown") return byLabel;
  const key = String(hint.key || "").trim();
  if (key && (!hint.label || hint.label === key)) {
    const byKey = symbolQuantity(key);
    if (byKey !== "unknown") return byKey;
  }
  return "unknown";
}

/** 物理量 → 常用单位（用于给观测量补齐单位） */
const DEFAULT_UNIT: Partial<Record<Quantity, string>> = {
  force: 'N',
  mass: 'kg',
  accel: 'm/s²',
  velocity: 'm/s',
  time: 's',
  displacement: 'm',
  work: 'J',
  energy: 'J',
  temperature: 'K',
  pressure: 'Pa',
  volume: 'L',
  concentration: 'mol/L',
  amount: 'mol',
  current: 'A',
  voltage: 'V',
  resistance: 'Ω',
  power: 'W',
  angle: '°',
  radius: 'm',
  height: 'm',
  length: 'm',
  frequency: 'Hz',
  wavelength: 'nm',
  density: 'kg/m³',
  charge: 'C',
  rate: 'mol/s',
  ph: '',
  capacitance: 'μF',
  fraction: '%',
};

export function defaultUnit(quantity: Quantity): string {
  return DEFAULT_UNIT[quantity] ?? "";
}

/** 从「测量口径」文本里提取开头单位，如 "V · 电压表" → "V"、"μm 单次" → "μm"、"% 示意" → "%" */
const CAL_UNITS = [
  'mol/L', 'g/mL', 'm³/s', 'kg/m³', 'g/cm³', 'μF', 'kΩ', 'MΩ', 'MPa', 'kPa', 'kg/t', '滴/min',
  'mL', 'mm', 'cm', 'km', 'μm', 'nm', 'kg', 'mg', 'mol', '℃', 'kHz', 'Hz', 'kJ', 'mA', 'kA', 'mC', 'μC',
  'Ω', 'Pa', 'V', 'A', 'J', 'W', 'N', 'K', '%', '°', 's', 'min', 'h', 'm', 'g', 'L',
];

export function calUnit(cal?: string): string {
  const text = String(cal || "").trim();
  if (!text) return "";
  for (const u of CAL_UNITS) {
    if (text.startsWith(u)) return u;
  }
  return "";
}
#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// openCodeScripts/validator/validate.ts
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_node_process = __toESM(require("node:process"), 1);

// src/constants.ts
var PLUGIN_NAME = "Active Review";
var RIBBON_TOOLTIP = `Open ${PLUGIN_NAME} Tab`;
var MESSAGE_PREFIX = `${PLUGIN_NAME}:`;
var TOLERANCE = 1e-3;
var MIN_CHOICE_COUNT = 2;
var MAX_CHOICE_COUNT = 6;
function clampChoiceCount(value) {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.floor(value) : 4;
  return Math.max(MIN_CHOICE_COUNT, Math.min(MAX_CHOICE_COUNT, n));
}
var DEFAULT_SESSION_CONFIG = {
  presentation: "all",
  choiceCount: 4,
  count: "all",
  trim: "seq",
  order: "source",
  seed: 0,
  submitMode: "any",
  gradeMode: "immediate",
  passScore: 80,
  managePresetId: "all",
  timerSessionMode: "off",
  timerSessionSeconds: 60,
  timerSessionWarningSeconds: 0,
  timerQuestionMode: "off",
  timerQuestionSeconds: 60,
  timerQuestionWarningSeconds: 0,
  stopwatchSession: false,
  stopwatchQuestion: false,
  navigator: true,
  allowFlag: true
};

// src/math/latex.ts
var STANDARD_OPERATORS = /* @__PURE__ */ new Set([
  "sin",
  "cos",
  "tan",
  "arcsin",
  "arccos",
  "arctan",
  "csc",
  "sec",
  "cot",
  "log",
  "ln",
  "exp",
  "min",
  "max"
]);
var COMBINATORIC_NAMES = {
  C: "C",
  comb: "C",
  P: "P",
  perm: "P"
};
function latexCall(name, args) {
  const list = args.join(", ");
  if (name === "abs") return `\\left|${args[0] ?? ""}\\right|`;
  const upright = COMBINATORIC_NAMES[name];
  if (upright !== void 0) return `\\mathrm{${upright}}(${list})`;
  if (STANDARD_OPERATORS.has(name)) return `\\${name}(${list})`;
  return `\\operatorname{${name}}(${list})`;
}
function latexIdentifier(name) {
  const cut = name.indexOf("_");
  if (cut > 0) {
    return `${latexIdentifier(name.slice(0, cut))}_{${name.slice(cut + 1)}}`;
  }
  return name.length <= 1 ? name : `\\mathrm{${name}}`;
}
function latexText(text) {
  return text.replace(/[\\{}%$#&_]/g, (ch) => `\\${ch}`);
}
function latexUnitText(text) {
  return `\\text{${latexText(text)}}`;
}
function mathStateAt(text, index, start) {
  let i = 0;
  let inline = start;
  let display = false;
  let paren = false;
  let bracket = false;
  while (i < index) {
    const ch = text[i];
    if (ch === "`") {
      const end = text.indexOf("`", i + 1);
      if (end < 0 || end >= index) return false;
      i = end + 1;
      continue;
    }
    if (ch === "\\") {
      const next = text[i + 1];
      if (next === "$") {
        i += 2;
        continue;
      }
      if (next === "(") paren = true;
      else if (next === ")") paren = false;
      else if (next === "[") bracket = true;
      else if (next === "]") bracket = false;
      i += 2;
      continue;
    }
    if (ch === "$") {
      if (text[i + 1] === "$") {
        display = !display;
        i += 2;
        continue;
      }
      inline = !inline;
      i++;
      continue;
    }
    i++;
  }
  return inline || display || paren || bracket;
}
function isInsideMath(text, index) {
  return mathStateAt(text, index, false);
}
function mathStateAfter(text, start = false) {
  return mathStateAt(text, text.length, start);
}

// src/math/units/dimensions.ts
var ZERO_DIM = [0, 0, 0, 0, 0, 0, 0];
function addDim(a, b) {
  return [
    a[0] + b[0],
    a[1] + b[1],
    a[2] + b[2],
    a[3] + b[3],
    a[4] + b[4],
    a[5] + b[5],
    a[6] + b[6]
  ];
}
function scaleDim(a, k) {
  return [a[0] * k, a[1] * k, a[2] * k, a[3] * k, a[4] * k, a[5] * k, a[6] * k];
}
function dimEquals(a, b) {
  for (let i = 0; i < 7; i++) if (a[i] !== b[i]) return false;
  return true;
}

// src/math/units/currency.ts
var CURRENCY_CODES = [
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "PHP",
  "AUD",
  "CAD",
  "CHF",
  "CNY",
  "INR",
  "KRW",
  "SGD"
];
var CURRENCIES = {
  USD: { code: "USD", symbol: "$", aliases: ["$", "USD", "US Dollar", "US Dollars", "Dollar", "Dollars"] },
  EUR: { code: "EUR", symbol: "\u20AC", aliases: ["\u20AC", "EUR", "Euro", "Euros"] },
  GBP: { code: "GBP", symbol: "\xA3", aliases: ["\xA3", "GBP", "Pound", "Pounds", "Pound Sterling"] },
  JPY: { code: "JPY", symbol: "\xA5", aliases: ["\xA5", "JPY", "Yen"] },
  PHP: { code: "PHP", symbol: "\u20B1", aliases: ["\u20B1", "PHP", "Peso", "Pesos", "Philippine Peso"] },
  AUD: { code: "AUD", symbol: "A$", aliases: ["A$", "AUD", "Australian Dollar", "Australian Dollars"] },
  CAD: { code: "CAD", symbol: "C$", aliases: ["C$", "CAD", "Canadian Dollar", "Canadian Dollars"] },
  CHF: { code: "CHF", symbol: "Fr", aliases: ["Fr", "CHF", "Franc", "Francs", "Swiss Franc"] },
  CNY: { code: "CNY", symbol: "\xA5", aliases: ["CNY", "Yuan", "Renminbi", "RMB"] },
  INR: { code: "INR", symbol: "\u20B9", aliases: ["\u20B9", "INR", "Rupee", "Rupees"] },
  KRW: { code: "KRW", symbol: "\u20A9", aliases: ["\u20A9", "KRW", "Won"] },
  SGD: { code: "SGD", symbol: "S$", aliases: ["S$", "SGD", "Singapore Dollar", "Singapore Dollars"] }
};
var CODE_SET = new Set(CURRENCY_CODES);
function isCurrencyCode(value) {
  return CODE_SET.has(value.trim().toUpperCase());
}
function toCurrencyCode(value) {
  const code = value.trim().toUpperCase();
  return isCurrencyCode(code) ? code : void 0;
}
var CURRENCY_UNITS = CURRENCY_CODES.map((code) => ({
  symbol: code,
  aliases: [...CURRENCIES[code].aliases],
  dim: ZERO_DIM,
  scale: 1,
  kind: "nonSI",
  namespace: "abstract",
  quantity: `currency_${code}`,
  prefixable: false,
  currencyCode: code
}));
var UNIT_BY_CODE = new Map(
  CURRENCY_UNITS.map((unit2) => [unit2.currencyCode, unit2])
);
function currencyUnit(code) {
  const unit2 = UNIT_BY_CODE.get(code);
  if (!unit2) throw new Error(`unknown currency code "${code}"`);
  return unit2;
}
function codesForLabel(label) {
  return LABEL_CODES.get(label.trim().toLowerCase()) ?? /* @__PURE__ */ new Set();
}
var CURRENCY_LABELS = (() => {
  const labels = /* @__PURE__ */ new Set();
  for (const code of CURRENCY_CODES) {
    for (const alias of CURRENCIES[code].aliases) labels.add(alias);
  }
  return [...labels].sort((a, b) => b.length - a.length || a.localeCompare(b));
})();
var LABEL_CODES = (() => {
  const map = /* @__PURE__ */ new Map();
  for (const code of CURRENCY_CODES) {
    for (const alias of CURRENCIES[code].aliases) {
      const key = alias.trim().toLowerCase();
      if (!map.has(key)) map.set(key, /* @__PURE__ */ new Set());
      map.get(key).add(code);
    }
  }
  return map;
})();
var CURRENCY_PHRASES = CURRENCY_CODES.flatMap(
  (code) => CURRENCIES[code].aliases.filter((alias) => /^[A-Za-z][A-Za-z ]*$/.test(alias)).map((alias) => [new RegExp(`\\b${alias}\\b`, "gi"), code])
).sort((a, b) => String(b[0]).length - String(a[0]).length);
function currencyCodeOfUnit(unit2) {
  for (const factor of unit2.factors) {
    const code = factor.unit.currencyCode;
    if (code !== void 0 && isCurrencyCode(code)) return code;
  }
  return void 0;
}

// src/math/units/registry.ts
var M = [1, 0, 0, 0, 0, 0, 0];
var KG = [0, 1, 0, 0, 0, 0, 0];
var S = [0, 0, 1, 0, 0, 0, 0];
var A = [0, 0, 0, 1, 0, 0, 0];
var K = [0, 0, 0, 0, 1, 0, 0];
var MOL = [0, 0, 0, 0, 0, 1, 0];
var CD = [0, 0, 0, 0, 0, 0, 1];
var AREA = [2, 0, 0, 0, 0, 0, 0];
var VOLUME = [3, 0, 0, 0, 0, 0, 0];
var SPEED = [1, 0, -1, 0, 0, 0, 0];
var N_DIM = [1, 1, -2, 0, 0, 0, 0];
var J_DIM = [2, 1, -2, 0, 0, 0, 0];
var W_DIM = [2, 1, -3, 0, 0, 0, 0];
var PA_DIM = [-1, 1, -2, 0, 0, 0, 0];
var HZ_DIM = [0, 0, -1, 0, 0, 0, 0];
var C_DIM = [0, 0, 1, 1, 0, 0, 0];
var V_DIM = [2, 1, -3, -1, 0, 0, 0];
var OHM_DIM = [2, 1, -3, -2, 0, 0, 0];
var F_DIM = [-2, -1, 4, 2, 0, 0, 0];
var S_DIM = [-2, -1, 3, 2, 0, 0, 0];
var WB_DIM = [2, 1, -2, -1, 0, 0, 0];
var T_DIM = [0, 1, -2, -1, 0, 0, 0];
var H_DIM = [2, 1, -2, -2, 0, 0, 0];
var INCH = 0.0254;
var FOOT = 0.3048;
var YARD = 0.9144;
var MILE = 1609.344;
var ACRE = 4046.8564224;
var POUND = 0.45359237;
var OUNCE = 0.028349523125;
var SLUG = 14.593902937206364;
var SHORT_TON = 907.18474;
var LBF = 4.4482216152605;
var KIP = 4448.2216152605;
var PSI = LBF / (INCH * INCH);
var PSF = LBF / (FOOT * FOOT);
var KSI = KIP / (INCH * INCH);
var BTU = 1055.05585262;
var FT_LBF = FOOT * LBF;
var HP = 745.6998715822702;
var GALLON = 0.003785411784;
var QUART = GALLON / 4;
var PINT = QUART / 2;
var FLUID_OUNCE = GALLON / 128;
var MPH = MILE / 3600;
var KNOT = 1852 / 3600;
var RANKINE = 5 / 9;
function unit(init) {
  return {
    symbol: init.symbol,
    aliases: init.aliases ?? [],
    dim: init.dim,
    scale: init.scale ?? 1,
    kind: init.kind ?? "derived",
    namespace: init.namespace ?? "si",
    quantity: init.quantity,
    prefixable: init.prefixable ?? true,
    expansion: init.expansion,
    offset: init.offset,
    english: init.english,
    temperature: init.temperature
  };
}
var SI_UNITS = [
  // Base units
  unit({ symbol: "m", aliases: ["metre", "metres", "meter", "meters"], dim: M, kind: "base" }),
  unit({ symbol: "kg", aliases: ["kilogram", "kilograms"], dim: KG, kind: "base", prefixable: false, expansion: "kg" }),
  unit({ symbol: "g", aliases: ["gram", "grams"], dim: KG, scale: 1e-3, kind: "base", expansion: "g" }),
  unit({ symbol: "s", aliases: ["sec", "second", "seconds"], dim: S, kind: "base" }),
  unit({ symbol: "A", aliases: ["ampere", "amperes", "amp", "amps"], dim: A, kind: "base", quantity: "current" }),
  unit({ symbol: "K", aliases: ["kelvin", "kelvins"], dim: K, kind: "base", temperature: "absolute" }),
  unit({ symbol: "mol", aliases: ["mole", "moles"], dim: MOL, kind: "base" }),
  unit({ symbol: "cd", aliases: ["candela", "candelas"], dim: CD, kind: "base" }),
  // Common derived units
  unit({ symbol: "N", aliases: ["newton", "newtons"], dim: N_DIM, quantity: "force", expansion: "kg*m/s^2" }),
  unit({ symbol: "J", aliases: ["joule", "joules"], dim: J_DIM, quantity: "energy", expansion: "N*m" }),
  unit({ symbol: "W", aliases: ["watt", "watts"], dim: W_DIM, quantity: "power", expansion: "J/s" }),
  unit({ symbol: "Pa", aliases: ["pascal", "pascals"], dim: PA_DIM, quantity: "pressure", expansion: "N/m^2" }),
  unit({ symbol: "Hz", aliases: ["hertz"], dim: HZ_DIM, quantity: "frequency", expansion: "1/s" }),
  unit({ symbol: "C", aliases: ["coulomb", "coulombs"], dim: C_DIM, quantity: "charge", expansion: "A*s" }),
  unit({ symbol: "V", aliases: ["volt", "volts"], dim: V_DIM, quantity: "voltage", expansion: "W/A" }),
  unit({ symbol: "\u03A9", aliases: ["ohm", "ohms"], dim: OHM_DIM, quantity: "resistance", expansion: "V/A" }),
  unit({ symbol: "F", aliases: ["farad", "farads"], dim: F_DIM, quantity: "capacitance", expansion: "C/V" }),
  unit({ symbol: "S", aliases: ["siemens"], dim: S_DIM, quantity: "conductance", expansion: "A/V" }),
  unit({ symbol: "Wb", aliases: ["weber", "webers"], dim: WB_DIM, quantity: "magnetic_flux", expansion: "V*s" }),
  unit({ symbol: "T", aliases: ["tesla", "teslas"], dim: T_DIM, quantity: "flux_density", expansion: "Wb/m^2" }),
  unit({ symbol: "H", aliases: ["henry", "henries"], dim: H_DIM, quantity: "inductance", expansion: "Wb/A" }),
  // Non-SI electrical units
  unit({ symbol: "VA", aliases: ["volt-ampere", "voltamperes"], dim: W_DIM, kind: "nonSI", quantity: "apparent_power" }),
  unit({ symbol: "var", aliases: ["volt-ampere-reactive"], dim: W_DIM, kind: "nonSI", quantity: "reactive_power" }),
  unit({ symbol: "Wh", aliases: ["watt-hour", "watt-hour", "watthour"], dim: J_DIM, scale: 3600, kind: "nonSI", quantity: "energy" }),
  unit({ symbol: "Ah", aliases: ["ampere-hour", "amperehour"], dim: C_DIM, scale: 3600, kind: "nonSI", quantity: "charge" }),
  // Accepted non-SI
  unit({ symbol: "L", aliases: ["l", "litre", "litres", "liter", "liters"], dim: [3, 0, 0, 0, 0, 0, 0], scale: 1e-3, kind: "nonSI" }),
  unit({ symbol: "min", aliases: ["minute", "minutes"], dim: S, scale: 60, kind: "nonSI", prefixable: false }),
  unit({ symbol: "h", aliases: ["hr", "hour", "hours"], dim: S, scale: 3600, kind: "nonSI", prefixable: false }),
  unit({ symbol: "d", aliases: ["day", "days"], dim: S, scale: 86400, kind: "nonSI", prefixable: false }),
  unit({ symbol: "t", aliases: ["tonne", "tonnes"], dim: KG, scale: 1e3, kind: "nonSI", prefixable: false }),
  unit({ symbol: "bar", aliases: ["bars"], dim: PA_DIM, scale: 1e5, kind: "nonSI" }),
  unit({ symbol: "atm", aliases: ["atmosphere", "atmospheres"], dim: PA_DIM, scale: 101325, kind: "nonSI", prefixable: false }),
  unit({ symbol: "eV", aliases: ["electronvolt", "electronvolts"], dim: J_DIM, scale: 1602176634e-28, kind: "nonSI" }),
  unit({ symbol: "%", aliases: ["percent"], dim: [0, 0, 0, 0, 0, 0, 0], scale: 0.01, kind: "dimensionless", quantity: "fraction", prefixable: false }),
  unit({ symbol: "ppm", aliases: [], dim: [0, 0, 0, 0, 0, 0, 0], scale: 1e-6, kind: "dimensionless", quantity: "ratio", prefixable: false }),
  unit({ symbol: "rad", aliases: ["radian", "radians"], dim: [0, 0, 0, 0, 0, 0, 0], scale: 1, kind: "dimensionless", quantity: "angle", prefixable: false }),
  unit({ symbol: "deg", aliases: ["degree", "degrees", "\xB0"], dim: [0, 0, 0, 0, 0, 0, 0], scale: Math.PI / 180, kind: "dimensionless", quantity: "angle", prefixable: false }),
  unit({ symbol: "grad", aliases: ["gradian", "gradians", "gon"], dim: [0, 0, 0, 0, 0, 0, 0], scale: Math.PI / 200, kind: "dimensionless", quantity: "angle", prefixable: false }),
  unit({ symbol: "rev", aliases: ["revolution", "revolutions", "turn", "turns"], dim: [0, 0, 0, 0, 0, 0, 0], scale: 2 * Math.PI, kind: "dimensionless", quantity: "angle", prefixable: false }),
  // ------------------------------------------------------------------
  // US customary / Imperial units. Same registry as SI on purpose: a note
  // may mix them, and the value conversion is exact.
  // ------------------------------------------------------------------
  unit({ symbol: "in", aliases: ["inch", "inches"], dim: M, scale: INCH, kind: "nonSI", quantity: "length", prefixable: false, english: true }),
  unit({ symbol: "ft", aliases: ["foot", "feet"], dim: M, scale: FOOT, kind: "nonSI", quantity: "length", prefixable: false, english: true }),
  unit({ symbol: "yd", aliases: ["yard", "yards"], dim: M, scale: YARD, kind: "nonSI", quantity: "length", prefixable: false, english: true }),
  unit({ symbol: "mi", aliases: ["mile", "miles"], dim: M, scale: MILE, kind: "nonSI", quantity: "length", prefixable: false, english: true }),
  unit({ symbol: "acre", aliases: ["acres"], dim: AREA, scale: ACRE, kind: "nonSI", quantity: "area", prefixable: false, english: true }),
  unit({ symbol: "lb", aliases: ["pound", "pounds", "lbm"], dim: KG, scale: POUND, kind: "nonSI", quantity: "mass", prefixable: false, english: true }),
  unit({ symbol: "oz", aliases: ["ounce", "ounces"], dim: KG, scale: OUNCE, kind: "nonSI", quantity: "mass", prefixable: false, english: true }),
  unit({ symbol: "slug", aliases: ["slugs"], dim: KG, scale: SLUG, kind: "nonSI", quantity: "mass", prefixable: false, english: true }),
  unit({ symbol: "ton", aliases: ["shortton", "shorttons"], dim: KG, scale: SHORT_TON, kind: "nonSI", quantity: "mass", prefixable: false, english: true }),
  unit({ symbol: "lbf", aliases: ["poundforce", "poundsforce"], dim: N_DIM, scale: LBF, kind: "nonSI", quantity: "force", prefixable: false, english: true }),
  unit({ symbol: "kip", aliases: ["kips"], dim: N_DIM, scale: KIP, kind: "nonSI", quantity: "force", prefixable: false, english: true }),
  unit({ symbol: "psi", aliases: ["poundpersquareinch"], dim: PA_DIM, scale: PSI, kind: "nonSI", quantity: "pressure", prefixable: false, english: true }),
  unit({ symbol: "psf", aliases: ["poundpersquarefoot"], dim: PA_DIM, scale: PSF, kind: "nonSI", quantity: "pressure", prefixable: false, english: true }),
  unit({ symbol: "ksi", aliases: [], dim: PA_DIM, scale: KSI, kind: "nonSI", quantity: "pressure", prefixable: false, english: true }),
  unit({ symbol: "BTU", aliases: ["btu", "btus"], dim: J_DIM, scale: BTU, kind: "nonSI", quantity: "energy", prefixable: false, english: true }),
  unit({ symbol: "ftlb", aliases: ["footpound", "footpounds"], dim: J_DIM, scale: FT_LBF, kind: "nonSI", quantity: "energy", prefixable: false, english: true }),
  unit({ symbol: "hp", aliases: ["horsepower"], dim: W_DIM, scale: HP, kind: "nonSI", quantity: "power", prefixable: false, english: true }),
  unit({ symbol: "gal", aliases: ["gallon", "gallons"], dim: VOLUME, scale: GALLON, kind: "nonSI", quantity: "volume", prefixable: false, english: true }),
  unit({ symbol: "qt", aliases: ["quart", "quarts"], dim: VOLUME, scale: QUART, kind: "nonSI", quantity: "volume", prefixable: false, english: true }),
  unit({ symbol: "pt", aliases: ["pint", "pints"], dim: VOLUME, scale: PINT, kind: "nonSI", quantity: "volume", prefixable: false, english: true }),
  unit({ symbol: "floz", aliases: ["fluidounce", "fluidounces"], dim: VOLUME, scale: FLUID_OUNCE, kind: "nonSI", quantity: "volume", prefixable: false, english: true }),
  unit({ symbol: "mph", aliases: ["milesperhour"], dim: SPEED, scale: MPH, kind: "nonSI", quantity: "speed", prefixable: false, english: true }),
  unit({ symbol: "knot", aliases: ["knots"], dim: SPEED, scale: KNOT, kind: "nonSI", quantity: "speed", prefixable: false, english: true }),
  // Temperature: absolute units carry an offset, interval units do not.
  unit({ symbol: "\xB0C", aliases: ["degC", "celsius"], dim: K, scale: 1, offset: 273.15, kind: "nonSI", quantity: "temperature", prefixable: false, temperature: "absolute" }),
  unit({ symbol: "\xB0F", aliases: ["degF", "fahrenheit"], dim: K, scale: RANKINE, offset: 459.67 * 5 / 9, kind: "nonSI", quantity: "temperature", prefixable: false, english: true, temperature: "absolute" }),
  unit({ symbol: "\xB0R", aliases: ["degR", "rankine"], dim: K, scale: RANKINE, kind: "nonSI", quantity: "temperature", prefixable: false, english: true, temperature: "absolute" }),
  unit({ symbol: "deltaC", aliases: ["delta\xB0C"], dim: K, scale: 1, kind: "nonSI", quantity: "temperature_interval", prefixable: false, temperature: "delta" }),
  unit({ symbol: "deltaF", aliases: ["delta\xB0F"], dim: K, scale: RANKINE, kind: "nonSI", quantity: "temperature_interval", prefixable: false, english: true, temperature: "delta" })
];
var ABSTRACT_UNITS = [
  unit({
    symbol: "u",
    aliases: ["unit", "units", "abstract unit", "abstract units", "arb. unit", "arb. units"],
    dim: M,
    kind: "nonSI",
    namespace: "abstract",
    quantity: "abstract_length",
    prefixable: false,
    expansion: "u"
  }),
  // Currency codes are abstract atoms so `unit("USD")` resolves through the
  // same SI → abstract fallback as any other unit string.
  ...CURRENCY_UNITS
];
var ABSTRACT_ALIASES = [
  [/\bsq(?:uare)?\.?\s*u(?:nits?)?\b/gi, "u^2"],
  [/\bunits?\s+squared\b/gi, "u^2"],
  [/\bsqr\.?\s*u(?:nits?)?\b/gi, "u^2"],
  [/\bcu(?:bic)?\.?\s*u(?:nits?)?\b/gi, "u^3"],
  [/\bunits?\s+cubed\b/gi, "u^3"],
  [/\babstract\s+units?\b/gi, "u"],
  [/\barb\.?\s+units?\b/gi, "u"],
  // Currency names such as `Dollar` / `Philippine Peso` rewrite to their ISO
  // code so `unit("Dollar")` and typed labels resolve to the canonical atom.
  ...CURRENCY_PHRASES
];
var SI_SYMBOLS = /* @__PURE__ */ new Map();
var SI_ALIASES = /* @__PURE__ */ new Map();
for (const u of SI_UNITS) {
  SI_SYMBOLS.set(u.symbol, u);
  for (const a of u.aliases) {
    const key = a.toLowerCase();
    if (!SI_ALIASES.has(key)) SI_ALIASES.set(key, u);
  }
}
var ABSTRACT_SYMBOLS = /* @__PURE__ */ new Map();
var ABSTRACT_ALIASES_MAP = /* @__PURE__ */ new Map();
for (const u of ABSTRACT_UNITS) {
  ABSTRACT_SYMBOLS.set(u.symbol, u);
  for (const a of u.aliases) ABSTRACT_ALIASES_MAP.set(a.toLowerCase(), u);
}
function lookupUnitSymbol(system, symbol) {
  return system === "abstract" ? ABSTRACT_SYMBOLS.get(symbol) : SI_SYMBOLS.get(symbol);
}
function lookupUnitAlias(system, alias) {
  const key = alias.toLowerCase();
  return system === "abstract" ? ABSTRACT_ALIASES_MAP.get(key) : SI_ALIASES.get(key);
}

// src/math/units/prefixes.ts
function prefix(symbol, power, aliases = []) {
  return { symbol, power, aliases };
}
var SI_PREFIXES = [
  prefix("Y", 24, ["yotta"]),
  prefix("Z", 21, ["zetta"]),
  prefix("E", 18, ["exa"]),
  prefix("P", 15, ["peta"]),
  prefix("T", 12, ["tera"]),
  prefix("G", 9, ["giga"]),
  prefix("M", 6, ["mega"]),
  prefix("k", 3, ["kilo"]),
  prefix("h", 2, ["hecto"]),
  prefix("da", 1, ["deca", "deka"]),
  prefix("d", -1, ["deci"]),
  prefix("c", -2, ["centi"]),
  prefix("m", -3, ["milli"]),
  prefix("\xB5", -6, ["micro", "u"]),
  prefix("n", -9, ["nano"]),
  prefix("p", -12, ["pico"]),
  prefix("f", -15, ["femto"]),
  prefix("a", -18, ["atto"]),
  prefix("z", -21, ["zepto"]),
  prefix("y", -24, ["yocto"])
];
var BY_SYMBOL = /* @__PURE__ */ new Map();
for (const p of SI_PREFIXES) BY_SYMBOL.set(p.symbol, p);
BY_SYMBOL.set("u", BY_SYMBOL.get("\xB5"));
BY_SYMBOL.set("\u03BC", BY_SYMBOL.get("\xB5"));
var PREFIXES_LONGEST_FIRST = [...SI_PREFIXES].sort(
  (a, b) => b.symbol.length - a.symbol.length
);
function prefixScale(prefix2) {
  return prefix2 === void 0 ? 1 : Math.pow(10, prefix2.power);
}
function findPrefix(symbol) {
  return BY_SYMBOL.get(symbol.trim());
}

// src/math/units/parseUnit.ts
var UnitError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "UnitError";
  }
};
var SUPERSCRIPT_DIGITS = "\u2070\xB9\xB2\xB3\u2074\u2075\u2076\u2077\u2078\u2079";
var SUPERSCRIPT_MINUS = "\u207B";
function expandSuperscripts(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    const isSuper = SUPERSCRIPT_DIGITS.includes(ch) || ch === SUPERSCRIPT_MINUS;
    if (!isSuper) {
      out += ch;
      i++;
      continue;
    }
    let digits = "";
    let negative = false;
    while (i < text.length) {
      const c = text[i];
      if (c === SUPERSCRIPT_MINUS) {
        negative = true;
        i++;
      } else if (SUPERSCRIPT_DIGITS.includes(c)) {
        digits += String(SUPERSCRIPT_DIGITS.indexOf(c));
        i++;
      } else break;
    }
    if (digits === "") {
      out += text[i - 1] ?? "";
      continue;
    }
    out += `^${negative ? "-" : ""}${digits}`;
  }
  return out;
}
function normalizeUnitText(text, system) {
  let out = expandSuperscripts(text.trim()).normalize("NFKC");
  out = out.replace(/[\u2126Ω]/g, "\u03A9").replace(/[\u00B5\u03BC]/g, "u").replace(/[·⋅×]/g, "*").replace(/÷/g, "/").replace(/[\u2212\u2013]/g, "-").replace(/\\cdot|\\times/g, "*").replace(/\\div/g, "/").replace(/\\left|\\right|\\displaystyle/g, "").replace(/\\[,;!]/g, "").replace(/\\ /g, " ");
  if (system === "abstract") {
    for (const [pattern, replacement] of ABSTRACT_ALIASES) {
      out = out.replace(pattern, replacement);
    }
  }
  return out;
}
var IDENT_START = /[A-Za-zΩ%°]/;
var IDENT_BODY = /[A-Za-zΩ%°]/;
function fromCanonical(canonical, expr, scale = expr.scale) {
  return (canonical - (expr.offset ?? 0)) / scale;
}
function resolveFactor(system, ident) {
  const bySymbol = lookupUnitSymbol(system, ident);
  if (bySymbol) return { unit: bySymbol };
  const byAlias = lookupUnitAlias(system, ident);
  if (byAlias) return { unit: byAlias };
  for (const prefix2 of PREFIXES_LONGEST_FIRST) {
    const symbols = [prefix2.symbol, ...prefix2.aliases.filter((a) => a.length === 1)];
    for (const symbol of symbols) {
      if (!ident.startsWith(symbol)) continue;
      const rest = ident.slice(symbol.length);
      if (rest === "") continue;
      const unit2 = lookupUnitSymbol(system, rest);
      if (unit2 && unit2.prefixable) return { unit: unit2, prefix: prefix2 };
    }
  }
  throw new UnitError(`unknown unit "${ident}"`);
}
var UnitParser = class {
  constructor(source, system) {
    this.source = source;
    this.system = system;
    this.i = 0;
  }
  parse() {
    const factors = this.parseLevel(false);
    this.skipSpaces();
    if (this.i < this.source.length) {
      throw new UnitError(`unexpected "${this.source[this.i]}" in unit expression`);
    }
    return factors;
  }
  skipSpaces() {
    while (/\s/.test(this.source[this.i] ?? "")) this.i++;
  }
  parseLevel(closeOnParen) {
    const factors = [];
    let inDenominator = false;
    let justHadFactor = false;
    for (; ; ) {
      this.skipSpaces();
      const ch = this.source[this.i];
      if (ch === void 0) {
        if (closeOnParen) throw new UnitError('missing ")" in unit expression');
        break;
      }
      if (ch === ")") {
        if (!closeOnParen) throw new UnitError('unexpected ")" in unit expression');
        break;
      }
      if (ch === "*" || ch === "/") {
        if (!justHadFactor) {
          throw new UnitError("unit expression has an operator without a factor");
        }
        if (ch === "*") {
          if (inDenominator) {
            throw new UnitError(
              'ambiguous unit expression: "*" after "/" \u2014 write the product before the division (kg*m/s) or group the denominator (kg/(m*s))'
            );
          }
        } else {
          if (inDenominator) {
            throw new UnitError(
              'ambiguous unit expression: "/" after "/" \u2014 group the denominator, e.g. J/(kg*K)'
            );
          }
          inDenominator = true;
        }
        this.i++;
        justHadFactor = false;
        continue;
      }
      if (ch !== "(" && !IDENT_START.test(ch)) {
        throw new UnitError(`unexpected "${ch}" in unit expression`);
      }
      if (justHadFactor && inDenominator) {
        throw new UnitError(
          'ambiguous unit expression: implicit product after "/" \u2014 group the denominator'
        );
      }
      factors.push(...this.parseFactor(inDenominator));
      justHadFactor = true;
    }
    if (factors.length === 0) throw new UnitError("empty unit expression");
    if (!justHadFactor) throw new UnitError("unit expression ends with an operator");
    return factors;
  }
  parseFactor(negate) {
    this.skipSpaces();
    const ch = this.source[this.i];
    let parts;
    if (ch === "(") {
      this.i++;
      parts = this.parseLevel(true);
      this.skipSpaces();
      if (this.source[this.i] !== ")") throw new UnitError('missing ")" in unit expression');
      this.i++;
    } else {
      let ident = "";
      while (this.i < this.source.length && IDENT_BODY.test(this.source[this.i])) {
        ident += this.source[this.i];
        this.i++;
      }
      if (ident === "") throw new UnitError(`unexpected "${ch}" in unit expression`);
      const resolved = resolveFactor(this.system, ident);
      parts = [{ unit: resolved.unit, prefix: resolved.prefix, exponent: 1 }];
    }
    let exponent = this.parseExponent();
    if (negate) exponent = -exponent;
    return parts.map((part) => ({ ...part, exponent: part.exponent * exponent }));
  }
  parseExponent() {
    this.skipSpaces();
    if (this.source[this.i] !== "^") return 1;
    this.i++;
    let negative = false;
    if (this.source[this.i] === "-") {
      negative = true;
      this.i++;
    }
    let digits = "";
    while (this.i < this.source.length && /[0-9]/.test(this.source[this.i])) {
      digits += this.source[this.i];
      this.i++;
    }
    if (digits === "") throw new UnitError('missing exponent after "^"');
    return Number(digits) * (negative ? -1 : 1);
  }
};
function parseUnitExpr(text, system) {
  const source = normalizeUnitText(text, system);
  if (source === "") throw new UnitError("empty unit expression");
  const factors = new UnitParser(source, system).parse();
  return computeUnitExpr(factors, system);
}
function computeUnitExpr(factors, namespace) {
  const merged = /* @__PURE__ */ new Map();
  for (const factor of factors) {
    if (factor.exponent === 0) continue;
    const key = `${factor.unit.symbol}|${factor.prefix?.symbol ?? ""}`;
    const existing = merged.get(key);
    if (existing) existing.exponent += factor.exponent;
    else merged.set(key, { ...factor });
  }
  let dim = ZERO_DIM;
  let scale = 1;
  let offset;
  const kept = [];
  for (const factor of merged.values()) {
    if (factor.exponent === 0) continue;
    kept.push(factor);
    dim = addDim(dim, scaleDim(factor.unit.dim, factor.exponent));
    const factorScale = prefixScale(factor.prefix) * factor.unit.scale;
    scale *= Math.pow(factorScale, factor.exponent);
    if (factor.unit.offset !== void 0) {
      if (kept.length > 1 || factor.exponent !== 1) {
        throw new UnitError(
          `affine unit "${factor.unit.symbol}" cannot be combined; use its delta form or K`
        );
      }
      offset = factor.unit.offset;
    }
  }
  if (offset !== void 0 && kept.length !== 1) {
    throw new UnitError("an affine temperature unit cannot be combined with other units");
  }
  return { factors: kept, dim, scale, offset, namespace };
}
function atomOf(expr) {
  if (expr.factors.length !== 1) return null;
  const factor = expr.factors[0];
  return factor.exponent === 1 ? factor : null;
}
function namedUnitFor(expr) {
  if (expr.factors.length === 1 && expr.factors[0].exponent === 1) return expr;
  for (const candidate of SI_UNITS) {
    if (candidate.kind !== "derived" && candidate.kind !== "base") continue;
    if (candidate.namespace !== expr.namespace) continue;
    if (candidate.scale !== expr.scale) continue;
    if (!dimEquals(candidate.dim, expr.dim)) continue;
    return {
      factors: [{ unit: candidate, exponent: 1 }],
      dim: candidate.dim,
      scale: candidate.scale,
      namespace: candidate.namespace
    };
  }
  return null;
}
var DIMENSIONLESS_UNIT = {
  factors: [],
  dim: ZERO_DIM,
  scale: 1,
  namespace: "si"
};
function factorLabel(factor, exponent) {
  const base = `${factor.prefix?.symbol ?? ""}${factor.unit.symbol}`;
  return exponent === 1 ? base : `${base}^${exponent}`;
}
function describeUnit(expr) {
  if (expr.factors.length === 0) return "";
  const positive = expr.factors.filter((f) => f.exponent > 0);
  const negative = expr.factors.filter((f) => f.exponent < 0);
  const numerator = positive.map((f) => factorLabel(f, f.exponent)).join("*");
  if (negative.length === 0) return numerator === "" ? "1" : numerator;
  const denominator = negative.map((f) => factorLabel(f, -f.exponent)).join("*");
  const den = negative.length > 1 ? `(${denominator})` : denominator;
  return `${numerator === "" ? "1" : numerator}/${den}`;
}
function describeUnitWithPrefix(expr, prefix2) {
  if (expr.factors.length === 0) return "";
  const atom = atomOf(expr);
  if (atom && atom.prefix === void 0 && prefix2) {
    return `${prefix2.symbol}${atom.unit.symbol}`;
  }
  return describeUnit(expr);
}
function describeUnitLatex(expr, prefix2) {
  if (expr.factors.length === 0) return "";
  const atom = atomOf(expr);
  if (atom && atom.prefix === void 0 && prefix2) {
    return latexUnitText(`${prefix2.symbol}${atom.unit.symbol}`);
  }
  const factorText = (factor, exponent) => {
    const base = latexUnitText(`${factor.prefix?.symbol ?? ""}${factor.unit.symbol}`);
    return exponent === 1 ? base : `${base}^{${exponent}}`;
  };
  const positive = expr.factors.filter((f) => f.exponent > 0);
  const negative = expr.factors.filter((f) => f.exponent < 0);
  const numerator = positive.map((f) => factorText(f, f.exponent)).join("\\cdot ");
  if (negative.length === 0) return numerator === "" ? "1" : numerator;
  const denominator = negative.map((f) => factorText(f, -f.exponent)).join("\\cdot ");
  const den = negative.length > 1 ? `(${denominator})` : denominator;
  return `${numerator === "" ? "1" : numerator}/${den}`;
}

// src/math/units/format.ts
var LOG10 = Math.log(10);
function exponentOf(x) {
  return x === 0 ? 0 : Math.floor(Math.log(Math.abs(x)) / LOG10);
}
function roundSig(x, S2) {
  if (x === 0) return 0;
  const e = exponentOf(x);
  const f = Math.pow(10, S2 - 1 - e);
  return Math.sign(x) * (Math.round(Math.abs(x) * f) / f);
}
function truncateSig(x, S2) {
  if (x === 0) return 0;
  const e = exponentOf(x);
  const f = Math.pow(10, S2 - 1 - e);
  return Math.trunc(x * f) / f;
}
function ulp(x, S2, zeroTol) {
  if (x === 0) return zeroTol > 0 ? zeroTol : 1e-3;
  const e = exponentOf(x);
  return Math.pow(10, e - S2 + 1);
}
function trimFloat(x) {
  const s = String(Number(x.toPrecision(12)));
  return s === "-0" ? "0" : s;
}
function decimalString(x, S2) {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return "0";
  if (S2 === void 0) return trimFloat(x);
  const e = exponentOf(x);
  const decimals = S2 - 1 - e;
  if (decimals >= 0) return x.toFixed(Math.min(decimals, 20));
  return trimFloat(Number(x.toPrecision(S2)));
}
function roundForPrecision(x, policy) {
  const precision = policy.precision;
  if (precision?.kind === "sigfigs") return roundSig(x, precision.min);
  if (precision?.kind === "decimals") {
    const factor = Math.pow(10, precision.min);
    return Math.round(x * factor) / factor;
  }
  return x;
}
function mantissaText(x, policy) {
  if (policy.precision !== void 0) {
    return digitsFor(x, {
      kind: policy.precision.kind,
      min: policy.precision.min,
      max: policy.precision.min
    });
  }
  return trimFloat(x);
}
function digitsFor(mantissa, precision) {
  if (precision.kind === "sigfigs") {
    return decimalString(roundSig(mantissa, precision.max), precision.max);
  }
  const places = Math.max(0, Math.min(20, Math.trunc(precision.max)));
  const factor = Math.pow(10, places);
  const rounded = Math.round(mantissa * factor) / factor;
  const fixed = (Object.is(rounded, -0) ? 0 : rounded).toFixed(places);
  return fixed === `-${0 .toFixed(places)}` ? 0 .toFixed(places) : fixed;
}
function mantissaCap(policy) {
  if (policy.notation === "scientific") return 1;
  return policy.maxIntegerDigits ?? Infinity;
}
function chooseExponent(x, policy) {
  if (!Number.isFinite(x) || x === 0) return 0;
  const e = exponentOf(x);
  const intDigits = e + 1;
  const maxInt = policy.maxIntegerDigits;
  if (policy.notation === "scientific") return e;
  if (maxInt !== void 0 && intDigits > maxInt) return intDigits - maxInt;
  if (policy.notation === "decimal") return 0;
  const precision = policy.precision;
  if (precision?.kind === "decimals") {
    return e < -precision.max || e > 8 ? e : 0;
  }
  return e < -3 || e >= 4 ? e : 0;
}
function layout(x, policy) {
  let exponent = chooseExponent(x, policy);
  const cap = mantissaCap(policy);
  if (Number.isFinite(cap) && x !== 0) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const mantissa = x / Math.pow(10, exponent);
      const rounded = roundForPrecision(mantissa, policy);
      const digits = Math.abs(rounded) >= 1 ? Math.floor(Math.log10(Math.abs(rounded))) + 1 : 0;
      if (digits <= cap) break;
      exponent += digits - cap;
    }
  }
  return { exponent, mantissa: x / Math.pow(10, exponent) };
}
function precisionStep(value, precision, zeroTol, exponent = 0) {
  if (precision.kind === "sigfigs") return ulp(value, precision.min, zeroTol);
  return Math.pow(10, exponent - precision.min);
}
function choosePrefix(canonical, atom, allowed, maxIntegerDigits) {
  if (canonical === 0) return void 0;
  if (!atom.unit.prefixable) return void 0;
  const list = allowed === "auto" ? SI_PREFIXES : allowed === "none" ? [] : allowed;
  const upper = maxIntegerDigits === void 0 ? 1e3 : Math.pow(10, maxIntegerDigits);
  const inRangeFor = (candidate) => {
    const scale = prefixScale(candidate) * atom.unit.scale;
    const x = Math.abs(canonical / scale);
    return x >= 1 && x < upper;
  };
  if (inRangeFor(void 0)) return void 0;
  const usable = list.filter((candidate) => inRangeFor(candidate));
  if (usable.length === 0) return void 0;
  const engineering = usable.filter((candidate) => candidate.power % 3 === 0);
  const candidates = maxIntegerDigits === void 0 ? engineering.length > 0 ? engineering : usable : engineering;
  if (candidates.length === 0) return void 0;
  return [...candidates].sort((a, b) => b.power - a.power)[0];
}
function resolveDisplay(canonical, policy) {
  let unit2 = policy.unit;
  let atom = atomOf(unit2);
  if (policy.display === "expanded" && atom?.unit.expansion) {
    try {
      unit2 = parseUnitExpr(atom.unit.expansion, unit2.namespace);
      atom = atomOf(unit2);
    } catch {
    }
  }
  if (policy.display === "atomic" && atom === null) {
    const named = namedUnitFor(unit2);
    if (named !== null) {
      unit2 = named;
      atom = atomOf(unit2);
    }
  }
  let outsidePrefix;
  if (atom && atom.prefix === void 0) {
    if (policy.prefix) {
      outsidePrefix = policy.prefix;
    } else if (policy.display === "atomic" && policy.allowedPrefixes !== "none" && policy.unitLabel === void 0) {
      outsidePrefix = choosePrefix(
        canonical,
        atom,
        policy.allowedPrefixes,
        policy.maxIntegerDigits
      );
    }
  }
  const scale = unit2.scale * prefixScale(outsidePrefix);
  return { unit: unit2, prefix: outsidePrefix, scale };
}
function resolveLayout(canonical, policy) {
  const display = resolveDisplay(canonical, policy);
  const x = fromCanonical(canonical, display.unit, display.scale);
  const { exponent, mantissa } = layout(x, policy);
  return { display, exponent, mantissa };
}
function quantityTolerance(canonical, policy) {
  const precision = policy.precision ?? { kind: "sigfigs", min: 3, max: 15 };
  if (canonical === 0) {
    return {
      shown: 0,
      step: 0,
      canonicalStep: 0,
      displayScale: 1,
      exponent: 0
    };
  }
  if (policy.components !== void 0 && policy.components.length > 0) {
    const decimals = precision.kind === "decimals" ? precision.min : 0;
    const step2 = compoundStep(policy, decimals);
    return {
      shown: canonical,
      step: step2,
      canonicalStep: step2,
      displayScale: 1,
      exponent: 0
    };
  }
  const layout2 = resolveLayout(canonical, policy);
  const shown = displayValue(canonical, policy);
  const step = precisionStep(shown, precision, 0, layout2.exponent);
  const displayScale = layout2.display.scale;
  return {
    shown,
    step,
    canonicalStep: step * displayScale,
    displayScale,
    exponent: layout2.exponent
  };
}
function displayValue(canonical, policy) {
  if (policy.components !== void 0 && policy.components.length > 0) return canonical;
  const display = resolveDisplay(canonical, policy);
  return fromCanonical(canonical, display.unit, display.scale);
}
function unitSuffix(display, unitLabel, math = false) {
  if (unitLabel !== void 0) return math ? latexUnitText(unitLabel) : unitLabel;
  if (display.unit.factors.length === 0) return "";
  return math ? describeUnitLatex(display.unit, display.prefix) : describeUnitWithPrefix(display.unit, display.prefix);
}
function compoundStep(policy, decimals) {
  const components = policy.components ?? [];
  const last = components[components.length - 1];
  return Math.pow(10, -decimals) * (last ? last.scale : 1);
}
function fmtCompound(canonical, policy, options = {}) {
  const components = policy.components;
  if (components === void 0 || components.length === 0) {
    return fmtQuantity(canonical, policy, options);
  }
  const decimals = policy.precision?.kind === "decimals" ? policy.precision.max : 0;
  const step = compoundStep(policy, decimals);
  const snapped = step > 0 ? Math.round(canonical / step) * step : canonical;
  const sign = snapped < 0 ? "-" : "";
  let remaining = Math.abs(snapped);
  const parts = [];
  const halfStep = 0.5 * Math.pow(10, -Math.max(0, Math.min(20, decimals)));
  for (let i = 0; i < components.length; i++) {
    const unit2 = components[i];
    if (i === components.length - 1) {
      let value = remaining / unit2.scale;
      if (Math.abs(value) < halfStep) value = 0;
      parts.push({ count: 0, unit: unit2, value });
    } else {
      const count = Math.floor(remaining / unit2.scale + 1e-9);
      remaining -= count * unit2.scale;
      parts.push({ count, unit: unit2, value: count });
    }
  }
  let start = 0;
  while (start < parts.length - 1 && parts[start].value === 0) start++;
  const rendered = parts.slice(start).map((part, index, slice) => {
    const isLast = index === slice.length - 1;
    const number = isLast ? part.value.toFixed(Math.max(0, Math.min(20, decimals))) : String(part.count);
    const unit2 = options.math ? describeUnitLatex(part.unit) : describeUnit(part.unit);
    return options.math ? `${number}\\,${unit2}` : `${number} ${unit2}`;
  });
  return sign + rendered.join(options.math ? "\\ " : " ");
}
function groupIntegerDigits(text) {
  const m = /^([+-]?)(\d+)([\s\S]*)$/.exec(text);
  if (!m || m[2].length <= 3) return text;
  return `${m[1]}${m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${m[3]}`;
}
function fmtQuantity(canonical, policy, options = {}) {
  if (policy.components !== void 0 && policy.components.length > 0) {
    return fmtCompound(canonical, policy, options);
  }
  const layoutPolicy = policy.groupThousands ? { ...policy, notation: "decimal" } : policy;
  const { display, exponent, mantissa } = resolveLayout(canonical, layoutPolicy);
  const rounded = roundForPrecision(mantissa, layoutPolicy);
  let number = mantissaText(rounded === 0 ? 0 : rounded, layoutPolicy);
  if (exponent !== 0) {
    number = options.math ? `${number} \\times 10^{${exponent}}` : `${number} \xD7 10^${exponent}`;
  }
  number = trimNumericZeros(number);
  if (policy.groupThousands) {
    number = groupIntegerDigits(number);
    if (options.math) number = number.replace(/,/g, "{,}");
  }
  const currency = toCurrencyCode(policy.currency ?? "") ?? currencyCodeOfUnit(policy.unit);
  if (currency !== void 0 && policy.unitLabel !== void 0) {
    const label = options.math ? latexUnitText(policy.unitLabel) : policy.unitLabel;
    return `${label}${number}`;
  }
  const suffix = unitSuffix(display, policy.unitLabel, options.math);
  if (suffix === "") return number;
  return `${number}${options.math ? "\\," : " "}${suffix}`;
}
function displayKey(canonical, policy) {
  return fmtQuantity(canonical, policy);
}
function trimNumericZeros(text) {
  const m = /^(-?\d+)\.(\d+)([\s\S]*)$/.exec(text);
  if (!m) return text;
  const frac = m[2].replace(/0+$/, "");
  return frac === "" ? `${m[1]}${m[3]}` : `${m[1]}.${frac}${m[3]}`;
}
function fmtQuantityValue(value, minSigfigs = 3, options = {}) {
  const abstractPrefix = value.prefix !== void 0 && value.unit.namespace === "abstract";
  const policy = {
    id: "",
    valueName: "",
    type: "number",
    unitSystem: value.unit.namespace,
    unit: value.unit,
    unitLabel: value.label,
    unitMode: "expanded",
    display: options.display ?? "atomic",
    prefix: abstractPrefix ? void 0 : value.prefix,
    prefixPolicy: "any",
    allowedPrefixes: options.allowedPrefixes ?? "auto",
    precision: { kind: "sigfigs", min: minSigfigs, max: minSigfigs },
    notation: abstractPrefix ? "scientific" : options.notation ?? "auto",
    unitOptional: false,
    tol: 0,
    relTol: 0
  };
  return trimNumericZeros(fmtQuantity(value.canonical, policy, { math: options.math }));
}
function plainUnitText(unit2) {
  return describeUnit(unit2);
}

// src/math/units/resolveAnswer.ts
function isQuantityValue(value) {
  return typeof value === "object" && value !== null && "canonical" in value && "unit" in value;
}
function resolveSlotPolicy(slot, values) {
  let prefix2 = slot.prefix;
  if (slot.prefixRef !== void 0) {
    const raw = values[slot.prefixRef];
    if (typeof raw !== "string") {
      throw new Error(`prefix "${slot.prefixRef}" did not resolve to a prefix`);
    }
    prefix2 = findPrefix(raw);
    if (prefix2 === void 0 && raw.trim() !== "") {
      throw new Error(`prefix "${raw}" is not a known prefix`);
    }
  }
  let sourcePrefix = slot.sourcePrefix;
  if (slot.sourcePrefixRef !== void 0) {
    const raw = values[slot.sourcePrefixRef];
    if (typeof raw !== "string") {
      throw new Error(`source-prefix "${slot.sourcePrefixRef}" did not resolve to a prefix`);
    }
    sourcePrefix = findPrefix(raw);
    if (sourcePrefix === void 0 && raw.trim() !== "") {
      throw new Error(`source-prefix "${raw}" is not a known prefix`);
    }
  }
  if (prefix2 === slot.prefix && sourcePrefix === slot.sourcePrefix) return slot;
  return { ...slot, prefix: prefix2, sourcePrefix };
}
function resolveAnswer(spec, values) {
  const declared = spec.slots[0];
  if (!declared) throw new Error("rv-answer has no value binding");
  return resolveSlotAnswer(declared, values);
}
function resolveSlotAnswer(declared, values) {
  const raw = values[declared.valueName];
  if (isQuantityValue(raw)) {
    const abstractPrefix = raw.prefix !== void 0 && raw.unit.namespace === "abstract";
    const accepted = declared.acceptUnits;
    const hasAcceptedForDimension = accepted === void 0 || accepted.length === 0 || accepted.some((unit2) => dimEquals(unit2.dim, raw.unit.dim));
    const policy = {
      ...declared,
      unitSystem: raw.unit.namespace,
      unit: raw.unit,
      prefix: abstractPrefix ? void 0 : raw.prefix,
      notation: abstractPrefix ? "scientific" : declared.notation,
      unitMode: hasAcceptedForDimension ? declared.unitMode : "expanded",
      acceptUnits: hasAcceptedForDimension ? accepted : void 0
    };
    const display2 = resolveDisplay(raw.canonical, policy);
    return {
      canonical: raw.canonical,
      unit: raw.unit,
      policy,
      displayPrefix: display2.prefix,
      displayScale: display2.scale,
      text: fmtQuantity(raw.canonical, policy),
      numericValues: [raw.canonical]
    };
  }
  if (typeof raw !== "number" || !Number.isFinite(raw)) {
    throw new Error(
      `"${declared.valueName}" is not a finite number for the generated values`
    );
  }
  const slot = resolveSlotPolicy(declared, values);
  const sourceUnit = slot.sourceUnit ?? slot.unit;
  const sourceScale = sourceUnit.scale * prefixScale(slot.sourcePrefix);
  const canonical = raw * sourceScale + (sourceUnit.offset ?? 0);
  const display = resolveDisplay(canonical, slot);
  return {
    canonical,
    unit: slot.unit,
    policy: slot,
    displayPrefix: display.prefix,
    displayScale: display.scale,
    text: fmtQuantity(canonical, slot),
    numericValues: [canonical]
  };
}

// src/math/commands.ts
var EVAL_FUNC_ONE_ARG = /* @__PURE__ */ new Set([
  "sin",
  "cos",
  "tan",
  "arcsin",
  "arccos",
  "arctan",
  "csc",
  "sec",
  "cot",
  "log",
  "ln",
  "exp",
  "abs",
  "round",
  "radToDeg",
  "degToRad"
]);
var EVAL_FUNC_TWO_ARG = /* @__PURE__ */ new Set([
  "min",
  "max",
  "roundTo",
  // Combinatorics: `\perm(5, 2)` and `\comb(5, 2)` are the spelled-out
  // aliases of `\P(n, r)` and `\C(n, r)`.
  "perm",
  "comb"
]);
var BIG_OPERATORS = /* @__PURE__ */ new Set(["sum", "prod"]);
var CALCULUS_COMMANDS = /* @__PURE__ */ new Set(["int", "lim"]);
var DISPLAY_ONLY_COMMANDS = /* @__PURE__ */ new Set();
var LATEX_SYMBOL_COMMANDS = /* @__PURE__ */ new Set([
  "partial",
  "infty",
  "pm",
  "leq",
  "le",
  "geq",
  "ge",
  "neq",
  "approx",
  "equiv",
  "to",
  "rightarrow",
  "cdots",
  "ldots",
  "dots"
]);
var DISPLAY_FUNC_WITH_PAREN = /* @__PURE__ */ new Set([
  ...EVAL_FUNC_ONE_ARG,
  "min",
  "max",
  "roundTo",
  "classify"
]);
var DISPLAY_FUNC_WITH_PAREN_2ARG = /* @__PURE__ */ new Set([
  "min",
  "max",
  "roundTo",
  "C",
  "P",
  "perm",
  "comb"
]);
var MATH_FUNCTIONS = /* @__PURE__ */ new Set([
  ...EVAL_FUNC_ONE_ARG,
  ...EVAL_FUNC_TWO_ARG,
  "binom",
  "C",
  "P"
]);

// src/math/tokenizer.ts
var IGNORED_COMMANDS = /* @__PURE__ */ new Set([
  "left",
  "right",
  "displaystyle",
  "textstyle",
  "quad",
  "qquad",
  // limit placement is presentation only: \sum\limits_{…} ≡ \sum_{…}
  "limits",
  "nolimits",
  "displaylimits",
  // delimiter sizing: \bigg| ≡ |
  "big",
  "Big",
  "bigg",
  "Bigg",
  "bigl",
  "bigr",
  "Bigl",
  "Bigr",
  "biggl",
  "biggr",
  "Biggl",
  "Biggr"
]);
var SUPPORTED_COMMANDS = /* @__PURE__ */ new Set([
  // structural
  "frac",
  "sqrt",
  "cdot",
  "times",
  // functions, combinatorics, constants, degree literal
  ...MATH_FUNCTIONS,
  "pi",
  "circ",
  // classification (deferred to Pass 5 — tokenized so errors are readable)
  "classify",
  // big operators: \sum_{i=1}^{n} …, \prod_{i=1}^{n} …
  ...BIG_OPERATORS,
  // calculus: \lim_{x \to a}, \int_{a}^{b}, \diff_{x=a}
  ...CALCULUS_COMMANDS,
  // upright/relational symbols used in typed answers
  ...LATEX_SYMBOL_COMMANDS
]);
var INVERSE_MAP = {
  sin: "arcsin",
  cos: "arccos",
  tan: "arctan"
};
var VAR_NAME = /^[A-Za-z][A-Za-z0-9_]*$/;
function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const ch = src.charAt(i);
    if (/\s/.test(ch)) {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      const m = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(i));
      if (!m) throw new Error(`Bad number near "${src.slice(i, i + 5)}"`);
      out.push({ t: "num", v: Number(m[0]) });
      i += m[0].length;
    } else if (/[A-Za-z]/.test(ch)) {
      out.push({ t: "id", v: ch });
      i++;
    } else if (ch === "\\") {
      const m = /^\\([A-Za-z]+)/.exec(src.slice(i));
      if (m) {
        let name = m[1] ?? "";
        i += m[0].length;
        if (name === "var" || name === "variable") {
          if (src.charAt(i) !== "{") {
            throw new Error(`\\${name} must be followed by {name} (found "${src.slice(i, i + 5)}")`);
          }
          const closeIdx = src.indexOf("}", i + 1);
          if (closeIdx < 0) throw new Error(`\\${name}: missing closing "}"`);
          const refName = src.slice(i + 1, closeIdx).trim();
          if (!VAR_NAME.test(refName)) {
            throw new Error(
              `\\${name}{${refName}}: invalid variable name \u2014 must match [A-Za-z][A-Za-z0-9_]*`
            );
          }
          i = closeIdx + 1;
          out.push({ t: "ref", v: refName });
          continue;
        }
        if (name === "dfrac" || name === "tfrac") name = "frac";
        if (name === "mid") {
          out.push({ t: "op", v: "|" });
          continue;
        }
        if (name in INVERSE_MAP && src.slice(i, i + 5) === "^{-1}") {
          name = INVERSE_MAP[name];
          i += 5;
        }
        if (IGNORED_COMMANDS.has(name)) continue;
        if (!SUPPORTED_COMMANDS.has(name)) throw new Error(`Unsupported LaTeX command \\${name}`);
        out.push({ t: "cmd", v: name });
      } else if (",;! ".includes(src.charAt(i + 1))) {
        i += 2;
      } else {
        throw new Error(`Unexpected "${src.slice(i, i + 2)}"`);
      }
    } else if ("+-*/^(){}[],!_=|".includes(ch)) {
      out.push({ t: "op", v: ch });
      i++;
    } else {
      throw new Error(`Unexpected character "${ch}"`);
    }
  }
  return out;
}

// src/math/evaluator.ts
var MAX_BIG_OP_RANGE = 1e4;
var CALCULUS_STEPS = 14;
function extrapolate(samples, ratio, tolerance = 1e-6) {
  let end = samples.length - 1;
  while (end >= 0 && !Number.isFinite(samples[end])) end--;
  if (end < 1) return null;
  let start = end;
  while (start > 0 && Number.isFinite(samples[start - 1])) start--;
  const seq = samples.slice(start, end + 1);
  if (seq.length < 2) return null;
  const rows = [];
  let converged = false;
  let value = seq[seq.length - 1];
  let bestDiff = Infinity;
  for (let k = 0; k < seq.length; k++) {
    const row = [seq[k]];
    for (let j = 1; j <= k; j++) {
      const factor = Math.pow(ratio, j);
      row.push((factor * row[j - 1] - rows[k - 1][j - 1]) / (factor - 1));
    }
    rows.push(row);
    const diagonal = row[k];
    if (k > 0) {
      const previous = rows[k - 1][k - 1];
      const diff = Math.abs(diagonal - previous);
      if (diff <= tolerance * Math.max(1, Math.abs(diagonal))) converged = true;
      if (diff < bestDiff) {
        bestDiff = diff;
        value = diagonal;
      }
    }
  }
  return Number.isFinite(value) ? { value, converged } : null;
}
function diverges(samples) {
  const finite = samples.filter((v) => Number.isFinite(v));
  if (finite.length < 5) return null;
  const tail = finite.slice(-5);
  if (!tail.every((v) => Math.abs(v) > 1e3)) return null;
  const sign = Math.sign(tail[0]);
  if (sign === 0) return null;
  for (const value of tail) {
    if (Math.sign(value) !== sign) return null;
  }
  if (Math.abs(tail[tail.length - 1]) < 4 * Math.abs(tail[0])) return null;
  return sign > 0 ? Infinity : -Infinity;
}
function oneSidedLimit(f, x0, side) {
  const scale = Math.max(1, Math.abs(x0));
  const samples = [];
  for (let k = 0; k < CALCULUS_STEPS; k++) {
    const h = 0.5 * scale * Math.pow(0.5, k);
    samples.push(f(side > 0 ? x0 + h : x0 - h));
  }
  const infinities = samples.filter((v) => v === Infinity || v === -Infinity);
  if (infinities.length > 0) {
    if (infinities.every((v) => v === Infinity)) return Infinity;
    if (infinities.every((v) => v === -Infinity)) return -Infinity;
    return NaN;
  }
  const growth = diverges(samples);
  if (growth !== null) return growth;
  const result = extrapolate(samples, 2);
  return result !== null && result.converged ? result.value : NaN;
}
function twoSidedLimit(f, x0) {
  const left = oneSidedLimit(f, x0, -1);
  const right = oneSidedLimit(f, x0, 1);
  if (Number.isNaN(left) || Number.isNaN(right)) return NaN;
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    return left === right ? left : NaN;
  }
  const scale = Math.max(1, Math.abs(left), Math.abs(right));
  if (Math.abs(left - right) > 1e-6 * scale) return NaN;
  return (left + right) / 2;
}
function oneSidedDerivative(f, x0, side) {
  const scale = Math.max(1, Math.abs(x0));
  const samples = [];
  for (let k = 0; k < CALCULUS_STEPS; k++) {
    const h = 0.1 * scale * Math.pow(0.5, k);
    samples.push((f(x0 + side * h) - f(x0)) / (side * h));
  }
  const result = extrapolate(samples, 2);
  return result !== null && result.converged ? result.value : NaN;
}
function derivativeAt(f, x0) {
  const left = oneSidedDerivative(f, x0, -1);
  const right = oneSidedDerivative(f, x0, 1);
  if (Number.isNaN(left) || Number.isNaN(right)) return NaN;
  const scale = Math.max(1, Math.abs(left), Math.abs(right));
  if (Math.abs(left - right) > 1e-5 * scale) return NaN;
  return (left + right) / 2;
}
function nthDerivative(f, x0, order) {
  let g = f;
  for (let i = 0; i < order; i++) {
    const previous = g;
    g = (x) => derivativeAt(previous, x);
  }
  return g(x0);
}
function simpson(fa, fm, fb, a, b) {
  return (b - a) / 6 * (fa + 4 * fm + fb);
}
function adaptiveSimpson(f, a, b, fa, fm, fb, whole, eps, depth) {
  const m = (a + b) / 2;
  const lm = (a + m) / 2;
  const rm = (m + b) / 2;
  const flm = f(lm);
  const frm = f(rm);
  const left = simpson(fa, flm, fm, a, m);
  const right = simpson(fm, frm, fb, m, b);
  const delta = left + right - whole;
  if (depth <= 0 || !Number.isFinite(delta) || Math.abs(delta) <= 15 * eps) {
    return left + right + delta / 15;
  }
  return adaptiveSimpson(f, a, m, fa, flm, fm, left, eps / 2, depth - 1) + adaptiveSimpson(f, m, b, fm, frm, fb, right, eps / 2, depth - 1);
}
function numericIntegral(f, a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN;
  const sign = a <= b ? 1 : -1;
  let lo = Math.min(a, b);
  let hi = Math.max(a, b);
  if (lo === hi) return 0;
  const nudge = Math.max(1, Math.abs(hi - lo)) * 1e-8;
  for (let i = 0; i < 8 && !Number.isFinite(f(lo)); i++) lo += nudge;
  for (let i = 0; i < 8 && !Number.isFinite(f(hi)); i++) hi -= nudge;
  if (!(lo < hi)) return NaN;
  const fa = f(lo);
  const fb = f(hi);
  const fm = f((lo + hi) / 2);
  if (!Number.isFinite(fa) || !Number.isFinite(fb) || !Number.isFinite(fm)) return NaN;
  const whole = simpson(fa, fm, fb, lo, hi);
  const result = adaptiveSimpson(f, lo, hi, fa, fm, fb, whole, 1e-10, 25);
  return Number.isFinite(result) ? sign * result : NaN;
}
function applyOneArg(name, x) {
  switch (name) {
    case "sin":
      return Math.sin(x);
    case "cos":
      return Math.cos(x);
    case "tan":
      return Math.tan(x);
    case "arcsin":
      return Math.asin(x);
    case "arccos":
      return Math.acos(x);
    case "arctan":
      return Math.atan(x);
    case "csc":
      return 1 / Math.sin(x);
    case "sec":
      return 1 / Math.cos(x);
    case "cot":
      return 1 / Math.tan(x);
    case "log":
      return Math.log10(x);
    case "ln":
      return Math.log(x);
    case "exp":
      return Math.exp(x);
    case "abs":
      return Math.abs(x);
    case "round":
      return Math.round(x);
    case "radToDeg":
      return x * 180 / Math.PI;
    case "degToRad":
      return x * Math.PI / 180;
    default:
      throw new Error(`Unknown function \\${name}`);
  }
}
function applyTwoArg(name, a, b) {
  switch (name) {
    case "min":
      return Math.min(a, b);
    case "max":
      return Math.max(a, b);
    case "roundTo": {
      const factor = Math.pow(10, b);
      return Math.round(a * factor) / factor;
    }
    // Combinatorics aliases: `\perm(n, r)` = nPr, `\comb(n, r)` = nCr.
    case "perm":
      return permutations(a, b);
    case "comb":
      return binomial(a, b);
    default:
      throw new Error(`Unknown function \\${name}`);
  }
}
function factorial(n) {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return NaN;
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}
function factorialChecked(n) {
  const v = factorial(n);
  if (Number.isNaN(v)) {
    throw new Error(`Factorial needs a non-negative integer (got ${n})`);
  }
  return v;
}
function binomial(n, r) {
  if (!Number.isFinite(n) || !Number.isFinite(r)) return NaN;
  if (!Number.isInteger(n) || !Number.isInteger(r)) return NaN;
  if (n < 0 || r < 0 || r > n) return NaN;
  return factorial(n) / (factorial(r) * factorial(n - r));
}
function permutations(n, r) {
  if (!Number.isFinite(n) || !Number.isFinite(r)) return NaN;
  if (!Number.isInteger(n) || !Number.isInteger(r)) return NaN;
  if (n < 0 || r < 0 || r > n) return NaN;
  return factorial(n) / factorial(n - r);
}
var Parser = class {
  constructor(toks, env) {
    this.toks = toks;
    this.env = env;
    this.pos = 0;
  }
  run() {
    const v = this.expr();
    if (this.pos < this.toks.length) throw new Error("Unexpected trailing input");
    return v;
  }
  is(type, v) {
    const t = this.toks[this.pos];
    return t !== void 0 && t.t === type && t.v === v;
  }
  expect(v) {
    if (!this.is("op", v)) throw new Error(`Expected "${v}"`);
    this.pos++;
  }
  expr() {
    let v = this.term();
    for (; ; ) {
      if (this.is("op", "+")) {
        this.pos++;
        v += this.term();
      } else if (this.is("op", "-")) {
        this.pos++;
        v -= this.term();
      } else return v;
    }
  }
  startsFactor() {
    const t = this.toks[this.pos];
    if (!t) return false;
    if (t.t === "num" || t.t === "id" || t.t === "ref") return true;
    if (t.t === "op") return t.v === "(" || t.v === "{";
    return t.v !== "cdot" && t.v !== "times" && t.v !== "circ";
  }
  term() {
    let v = this.unary();
    for (; ; ) {
      if (this.is("cmd", "cdot") || this.is("cmd", "times") || this.is("op", "*")) {
        this.pos++;
        v *= this.unary();
      } else if (this.is("op", "/")) {
        this.pos++;
        v /= this.unary();
      } else if (this.startsFactor()) {
        v *= this.unary();
      } else return v;
    }
  }
  unary() {
    if (this.is("op", "-")) {
      this.pos++;
      return -this.unary();
    }
    if (this.is("op", "+")) {
      this.pos++;
      return this.unary();
    }
    const base = this.atom();
    let value = base;
    while (this.is("op", "!")) {
      this.pos++;
      value = factorialChecked(value);
    }
    if (this.is("op", "^")) {
      this.pos++;
      if (this.is("op", "{") && this.toks[this.pos + 1]?.t === "cmd" && this.toks[this.pos + 1]?.v === "circ" && this.toks[this.pos + 2]?.t === "op" && this.toks[this.pos + 2]?.v === "}") {
        this.pos += 3;
        return value * Math.PI / 180;
      }
      return Math.pow(value, this.exponent());
    }
    return value;
  }
  exponent() {
    if (this.is("op", "-")) {
      this.pos++;
      return -this.exponent();
    }
    let value;
    if (this.is("op", "{")) {
      value = this.group();
    } else if (this.is("op", "(")) {
      value = this.atom();
    } else {
      const t = this.toks[this.pos];
      if (t && (t.t === "num" || t.t === "id" || t.t === "ref")) value = this.atom();
      else throw new Error("Bad exponent");
    }
    if (this.is("op", "^")) {
      this.pos++;
      return Math.pow(value, this.exponent());
    }
    return value;
  }
  group() {
    this.expect("{");
    const v = this.expr();
    this.expect("}");
    return v;
  }
  parenExpr() {
    this.expect("(");
    const v = this.expr();
    this.expect(")");
    return v;
  }
  /**
   * Merge a trailing `_sub` / `_{sub}` into the variable name so `x_i`
   * resolves the same key the rv-def LHS declared.
   */
  subscriptedName(base) {
    if (!this.is("op", "_")) return base;
    this.pos++;
    const t = this.toks[this.pos];
    if (t && (t.t === "id" || t.t === "ref")) {
      this.pos++;
      return `${base}_${t.v}`;
    }
    if (t && t.t === "num") {
      this.pos++;
      return `${base}_${t.v}`;
    }
    if (this.is("op", "{")) {
      this.pos++;
      let sub = "";
      while (!this.is("op", "}")) {
        const inner = this.toks[this.pos];
        if (!inner) throw new Error('Missing "}" in subscript');
        sub += inner.t === "num" ? String(inner.v) : String(inner.v);
        this.pos++;
      }
      this.expect("}");
      if (sub === "") throw new Error("Empty subscript");
      return `${base}_${sub}`;
    }
    throw new Error('Expected a subscript after "_"');
  }
  /**
   * `\sum_{i=a}^{b} body` / `\prod_{i=a}^{b} body`. The body runs to the end
   * of the current **term**, so `\sum_{i=1}^{5} i + 1` is `(Σ i) + 1`.
   */
  bigOperator(name) {
    if (!this.is("op", "_")) {
      throw new Error(`\\${name} needs a lower limit: \\${name}_{i=1}^{n}`);
    }
    this.pos++;
    this.expect("{");
    const indexToken = this.toks[this.pos];
    if (!indexToken || indexToken.t !== "id") {
      throw new Error(`\\${name}: the lower limit must start with an index, e.g. _{i=1}`);
    }
    const index = indexToken.v;
    this.pos++;
    if (!this.is("op", "=")) {
      throw new Error(`\\${name}: the lower limit must be index=value, e.g. _{i=1}`);
    }
    this.pos++;
    const from = this.expr();
    this.expect("}");
    if (!this.is("op", "^")) {
      throw new Error(`\\${name} needs an upper limit: \\${name}_{i=1}^{n}`);
    }
    this.pos++;
    this.expect("{");
    const to = this.expr();
    this.expect("}");
    if (!Number.isInteger(from) || !Number.isInteger(to)) {
      throw new Error(`\\${name}: the limits must be integers`);
    }
    const steps = Math.abs(to - from) + 1;
    if (steps > MAX_BIG_OP_RANGE) {
      throw new Error(
        `\\${name}: ${steps} iterations exceeds the limit of ${MAX_BIG_OP_RANGE}`
      );
    }
    const bodyStart = this.pos;
    if (!this.startsFactor()) throw new Error(`\\${name} has no body`);
    const hadIndex = index in this.env;
    const previous = this.env[index];
    let acc = name === "sum" ? 0 : 1;
    try {
      const step = from <= to ? 1 : -1;
      for (let i = from; step > 0 ? i <= to : i >= to; i += step) {
        this.env[index] = i;
        this.pos = bodyStart;
        const v = this.term();
        acc = name === "sum" ? acc + v : acc * v;
      }
    } finally {
      if (hadIndex) this.env[index] = previous;
      else delete this.env[index];
    }
    return acc;
  }
  /**
   * A limit point: like a term, but it does not consume `^`, so a trailing
   * `^{+}` / `^{-}` stays available as the side marker.
   */
  limitPoint() {
    let value = this.signedAtom();
    for (; ; ) {
      if (this.is("cmd", "cdot") || this.is("cmd", "times") || this.is("op", "*")) {
        this.pos++;
        value *= this.signedAtom();
      } else if (this.is("op", "/")) {
        this.pos++;
        value /= this.signedAtom();
      } else if (this.startsFactor()) {
        value *= this.signedAtom();
      } else {
        return value;
      }
    }
  }
  signedAtom() {
    if (this.is("op", "-")) {
      this.pos++;
      return -this.signedAtom();
    }
    if (this.is("op", "+")) {
      this.pos++;
      return this.signedAtom();
    }
    return this.atom();
  }
  /** Evaluate the body at `variable = value`, leaving `pos` past the body. */
  calculusBody(start, variable, value) {
    const had = variable in this.env;
    const previous = this.env[variable];
    this.env[variable] = value;
    this.pos = start;
    try {
      return this.term();
    } finally {
      if (had) this.env[variable] = previous;
      else delete this.env[variable];
    }
  }
  /** Same as {@link calculusBody}, with the token stream cut at `end`. */
  calculusSlice(start, end, variable, value) {
    const full = this.toks;
    const had = variable in this.env;
    const previous = this.env[variable];
    try {
      this.toks = full.slice(0, end);
      this.env[variable] = value;
      this.pos = start;
      return this.term();
    } finally {
      this.toks = full;
      this.pos = end;
      if (had) this.env[variable] = previous;
      else delete this.env[variable];
    }
  }
  /** Index just past the current term, respecting nested brackets. */
  bodyEnd() {
    let depth = 0;
    let i = this.pos;
    while (i < this.toks.length) {
      const token = this.toks[i];
      if (token.t === "op") {
        if (token.v === "(" || token.v === "[" || token.v === "{") depth++;
        else if (token.v === ")" || token.v === "]" || token.v === "}") {
          if (depth === 0) break;
          depth--;
        } else if (depth === 0 && (token.v === "+" || token.v === "-" || token.v === "," || token.v === "=" || token.v === "|")) {
          break;
        }
      }
      i++;
    }
    return i;
  }
  /** `… dx` at the end of a term — the integration variable. */
  trailingDifferential(end) {
    const name = this.toks[end - 1];
    const d = this.toks[end - 2];
    if (d?.t === "id" && d.v === "d" && name !== void 0 && (name.t === "id" || name.t === "ref") && end - 2 > this.pos) {
      return { index: end - 2, name: name.v };
    }
    return null;
  }
  /**
   * `\lim_{x \to a} body`, with optional `a^{+}` / `a^{-}`.
   * Two-sided limits are finite only when both sides agree; otherwise the
   * result is `NaN` (undefined). Agreeing infinite sides yield ±Infinity.
   */
  limitOperator() {
    if (!this.is("op", "_")) {
      throw new Error("\\lim needs a limit: \\lim_{x \\to a}");
    }
    this.pos++;
    this.expect("{");
    const variableToken = this.toks[this.pos];
    if (!variableToken || variableToken.t !== "id" && variableToken.t !== "ref") {
      throw new Error("\\lim: the limit must start with a variable, e.g. _{x \\to 0}");
    }
    const variable = variableToken.v;
    this.pos++;
    if (!this.is("cmd", "to")) {
      throw new Error("\\lim: expected \\to, e.g. _{x \\to 0}");
    }
    this.pos++;
    const point = this.limitPoint();
    let side = 0;
    if (this.is("op", "^")) {
      this.pos++;
      const braced = this.is("op", "{");
      if (braced) this.pos++;
      const sign = this.toks[this.pos];
      if (sign?.t === "op" && (sign.v === "+" || sign.v === "-")) {
        side = sign.v === "+" ? 1 : -1;
        this.pos++;
      } else {
        throw new Error("\\lim: use ^{+} or ^{-} for a one-sided limit");
      }
      if (braced) this.expect("}");
    } else if (this.is("op", "+") || this.is("op", "-")) {
      side = this.toks[this.pos].v === "+" ? 1 : -1;
      this.pos++;
    }
    this.expect("}");
    const bodyStart = this.pos;
    if (!this.startsFactor()) throw new Error("\\lim has no body");
    const body = (x) => this.calculusBody(bodyStart, variable, x);
    return side === 0 ? twoSidedLimit(body, point) : oneSidedLimit(body, point, side);
  }
  /**
   * Detect `\frac{d}{dx}` / `\frac{d^{n}}{dx^{n}}`. Returns the variable,
   * order, and the token index just after the denominator.
   */
  derivativeSpec() {
    const toks = this.toks;
    const p = this.pos;
    if (!(toks[p]?.t === "op" && toks[p].v === "{")) return null;
    if (!(toks[p + 1]?.t === "id" && toks[p + 1].v === "d")) return null;
    let order = 1;
    let after = p + 2;
    if (toks[after]?.t === "op" && toks[after].v === "^") {
      if (!(toks[after + 1]?.t === "op" && toks[after + 1].v === "{")) return null;
      const value = toks[after + 2];
      if (!value || value.t !== "num") return null;
      order = value.v;
      if (!(toks[after + 3]?.t === "op" && toks[after + 3].v === "}")) return null;
      after += 4;
    }
    if (!(toks[after]?.t === "op" && toks[after].v === "}")) return null;
    after++;
    if (!(toks[after]?.t === "op" && toks[after].v === "{")) return null;
    if (!(toks[after + 1]?.t === "id" && toks[after + 1].v === "d")) return null;
    const variableToken = toks[after + 2];
    if (!variableToken || variableToken.t !== "id" && variableToken.t !== "ref") {
      return null;
    }
    const variable = variableToken.v;
    after += 3;
    let denominatorOrder = 1;
    if (toks[after]?.t === "op" && toks[after].v === "^") {
      if (!(toks[after + 1]?.t === "op" && toks[after + 1].v === "{")) return null;
      const value = toks[after + 2];
      if (!value || value.t !== "num") return null;
      denominatorOrder = value.v;
      if (!(toks[after + 3]?.t === "op" && toks[after + 3].v === "}")) return null;
      after += 4;
    }
    if (!(toks[after]?.t === "op" && toks[after].v === "}")) return null;
    after++;
    if (denominatorOrder !== order) return null;
    if (!Number.isInteger(order) || order < 1 || order > 4) {
      throw new Error("the derivative order must be an integer from 1 to 4");
    }
    return { variable, order, after };
  }
  isDerivativeFraction() {
    return this.derivativeSpec() !== null;
  }
  /**
   * `\frac{d}{dx} body \bigg|_{x=a}` — numerical derivative at a point.
   * Without an evaluation bar, the current value of the variable is used.
   */
  derivativeFraction() {
    const spec = this.derivativeSpec();
    if (!spec) throw new Error("Expected a derivative fraction");
    this.pos = spec.after;
    const bodyStart = this.pos;
    if (!this.startsFactor()) {
      throw new Error(`\\frac{d}{d${spec.variable}} has no body`);
    }
    const end = this.bodyEnd();
    const f = (x) => this.calculusSlice(bodyStart, end, spec.variable, x);
    this.pos = end;
    let point;
    if (this.is("op", "|")) {
      this.pos++;
      this.expect("_");
      this.expect("{");
      const barVariable = this.toks[this.pos];
      if (!barVariable || barVariable.t !== "id" && barVariable.t !== "ref") {
        throw new Error("the evaluation bar must be written |_{x=a}");
      }
      this.pos++;
      if (barVariable.v !== spec.variable) {
        throw new Error(
          `the evaluation bar variable "${barVariable.v}" must match d${spec.variable}`
        );
      }
      if (!this.is("op", "=")) {
        throw new Error("the evaluation bar must be written |_{x=a}");
      }
      this.pos++;
      point = this.expr();
      this.expect("}");
    }
    if (point === void 0) {
      const at = this.env[spec.variable];
      if (typeof at !== "number") {
        throw new Error(
          `\\frac{d}{d${spec.variable}}: "${spec.variable}" has no value to differentiate at \u2014 append \\bigg|_{${spec.variable}=a}`
        );
      }
      point = at;
    }
    const resume = this.pos;
    const result = nthDerivative(f, point, spec.order);
    this.pos = resume;
    return result;
  }
  /**
   * `\int_{a}^{b} body dx` or `\int_{x=a}^{b} body` — numerical definite
   * integral. Indefinite integration is intentionally unsupported.
   */
  integralOperator() {
    if (!this.is("op", "_")) {
      throw new Error("\\int needs limits: \\int_{a}^{b} \u2026 dx");
    }
    this.pos++;
    this.expect("{");
    let variable;
    let from;
    const first = this.toks[this.pos];
    const equals = this.toks[this.pos + 1];
    if (first && (first.t === "id" || first.t === "ref") && equals?.t === "op" && equals.v === "=") {
      variable = first.v;
      this.pos += 2;
      from = this.expr();
    } else {
      from = this.expr();
    }
    this.expect("}");
    if (!this.is("op", "^")) {
      throw new Error("\\int needs an upper limit: \\int_{a}^{b} \u2026 dx");
    }
    this.pos++;
    this.expect("{");
    const to = this.expr();
    this.expect("}");
    if (!this.startsFactor()) throw new Error("\\int has no integrand");
    const bodyStart = this.pos;
    const end = this.bodyEnd();
    let bodyEnd = end;
    const differential = this.trailingDifferential(end);
    if (differential && (variable === void 0 || differential.name === variable)) {
      variable = differential.name;
      bodyEnd = differential.index;
    }
    if (variable === void 0) {
      throw new Error(
        "\\int: include the differential, e.g. \\int_{0}^{1} x^{2}\\,dx, or write \\int_{x=0}^{1} \u2026"
      );
    }
    const integrandVariable = variable;
    const value = numericIntegral(
      (x) => this.calculusSlice(bodyStart, bodyEnd, integrandVariable, x),
      from,
      to
    );
    this.pos = end;
    return value;
  }
  atom() {
    const t = this.toks[this.pos];
    if (!t) throw new Error("Unexpected end of expression");
    this.pos++;
    if (t.t === "num") return t.v;
    if (t.t === "id") {
      const name = this.subscriptedName(t.v);
      if (name === "e" && !(name in this.env)) return Math.E;
      const v = this.env[name];
      if (v === void 0) throw new Error(`Unknown variable "${name}"`);
      return v;
    }
    if (t.t === "ref") {
      const name = this.subscriptedName(t.v);
      const v = this.env[name];
      if (v === void 0) throw new Error(`Unknown variable "${name}"`);
      return v;
    }
    if (t.t === "op" && t.v === "(") {
      const v = this.expr();
      this.expect(")");
      return v;
    }
    if (t.t === "op" && t.v === "{") {
      this.pos--;
      return this.group();
    }
    if (t.t === "cmd") {
      if (t.v === "pi") return Math.PI;
      if (t.v === "frac") {
        if (this.isDerivativeFraction()) return this.derivativeFraction();
        const n = this.group();
        const d = this.group();
        return n / d;
      }
      if (t.v === "sqrt") {
        if (this.is("op", "[")) {
          this.pos++;
          const n = this.expr();
          this.expect("]");
          const x = this.group();
          return Math.pow(x, 1 / n);
        }
        return Math.sqrt(this.group());
      }
      if (t.v === "circ") {
        throw new Error("\\circ must be used as a superscript, e.g. 30^{\\circ}");
      }
      if (EVAL_FUNC_ONE_ARG.has(t.v)) {
        const x = this.parenExpr();
        return applyOneArg(t.v, x);
      }
      if (EVAL_FUNC_TWO_ARG.has(t.v)) {
        this.expect("(");
        const a = this.expr();
        this.expect(",");
        const b = this.expr();
        this.expect(")");
        return applyTwoArg(t.v, a, b);
      }
      if (t.v === "binom") {
        if (this.is("op", "(")) {
          this.pos++;
          const n2 = this.expr();
          this.expect(",");
          const r2 = this.expr();
          this.expect(")");
          return binomial(n2, r2);
        }
        const n = this.group();
        const r = this.group();
        return binomial(n, r);
      }
      if (t.v === "C" || t.v === "P") {
        this.expect("(");
        const n = this.expr();
        this.expect(",");
        const r = this.expr();
        this.expect(")");
        return t.v === "C" ? binomial(n, r) : permutations(n, r);
      }
      if (t.v === "classify") {
        throw new Error("\\classify is available only inside <<rv:ev:...>> (arrives in Pass 5)");
      }
      if (BIG_OPERATORS.has(t.v)) {
        return this.bigOperator(t.v);
      }
      if (t.v === "lim") return this.limitOperator();
      if (t.v === "int") return this.integralOperator();
      if (DISPLAY_ONLY_COMMANDS.has(t.v) || LATEX_SYMBOL_COMMANDS.has(t.v)) {
        throw new Error(
          `\\${t.v} is display-only \u2014 write it in question, answer, or explanation text, not in a numeric expression`
        );
      }
      if (t.v === "cdot" || t.v === "times") {
        throw new Error(`\\${t.v} can only appear between two expressions`);
      }
      throw new Error(`Unexpected "${t.v}"`);
    }
    throw new Error(`Unexpected "${t.v}"`);
  }
};
function evaluate(src, env) {
  return new Parser(tokenize(src), env).run();
}

// src/math/units/parseInput.ts
var UNIT_START = /[A-Za-zΩ%°]/;
function currencyCodeForPolicy(policy) {
  return toCurrencyCode(policy.currency ?? "") ?? currencyCodeOfUnit(policy.unit);
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
var CURRENCY_LABEL_RE = new RegExp(CURRENCY_LABELS.map(escapeRegExp).join("|"), "gi");
function stripCurrencyLabel(text, code) {
  let rejected = false;
  const stripped = text.replace(CURRENCY_LABEL_RE, (label) => {
    if (!codesForLabel(label).has(code)) {
      rejected = true;
      return label;
    }
    return "";
  });
  return rejected ? null : stripped.trim();
}
function normalizeQuantityText(text, system, currencyCode) {
  let s = expandSuperscripts(text.trim()).normalize("NFKC");
  if (currencyCode !== void 0) {
    const stripped = stripCurrencyLabel(s, currencyCode);
    if (stripped === null) return "";
    s = stripped;
  } else {
    s = s.replace(/\$/g, "");
  }
  s = s.replace(/\\[()[\]]/g, "");
  s = s.replace(/\\left|\\right|\\displaystyle|\\textstyle/g, "");
  s = s.replace(/\\[,;!]/g, "");
  s = s.replace(/\\ /g, " ");
  s = s.replace(/\\text\{([^{}]*)\}/g, "$1");
  s = s.replace(/\\mathrm\{([^{}]*)\}/g, "$1");
  s = s.replace(/\\operatorname\{([^{}]*)\}/g, "$1");
  s = s.replace(/[\u00B5\u03BC]/g, "u");
  s = s.replace(/[\u2126]/g, "\u03A9");
  s = s.replace(/[·⋅×]/g, "*");
  s = s.replace(/÷/g, "/");
  s = s.replace(/[\u2212\u2013]/g, "-");
  s = s.replace(/\*\*/g, "^");
  s = s.replace(/,(?=\d{3}(?:\D|$))/g, "");
  s = s.replace(/(\d)[eE]([+-]?\d+)/g, "$1*10^$2");
  s = s.replace(/10\^\(([-+]?\d+)\)/g, "10^$1");
  if (system === "abstract") {
    for (const [pattern, replacement] of ABSTRACT_ALIASES) {
      s = s.replace(pattern, replacement);
    }
  }
  s = s.replace(/[ \t]+/g, " ").trim();
  if (currencyCode !== void 0 && s !== "") s = `${s} ${currencyCode}`;
  return s;
}
function tryMagnitude(source) {
  if (source === "") return null;
  try {
    const value = evaluate(source, {});
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}
function parseQuantityInput(text, policy) {
  const normalized = normalizeQuantityText(
    text,
    policy.unitSystem,
    currencyCodeForPolicy(policy)
  );
  if (normalized === "") return null;
  for (let i = 0; i < normalized.length; i++) {
    if (!UNIT_START.test(normalized[i])) continue;
    const magnitudeSource = normalized.slice(0, i).trim();
    if (magnitudeSource === "") continue;
    const magnitude = tryMagnitude(magnitudeSource);
    if (magnitude === null) continue;
    const unitSource = normalized.slice(i).trim();
    if (unitSource === "") continue;
    try {
      const unit2 = parseUnitExpr(unitSource, policy.unitSystem);
      return { magnitude, unit: unit2, magnitudeText: magnitudeSource };
    } catch (e) {
      if (!(e instanceof UnitError)) throw e;
    }
  }
  const alone = tryMagnitude(normalized);
  return alone === null ? null : { magnitude: alone, unit: null, magnitudeText: normalized };
}

// src/math/format.ts
function fmt(n) {
  if (!Number.isFinite(n)) return String(n);
  const s = Math.abs(n) >= 1e15 ? n.toPrecision(6) : String(Number(n.toFixed(4)));
  return s === "-0" ? "0" : s;
}

// src/math/expressionCriterion.ts
var StructureError = class extends Error {
};
var CLOSERS = /* @__PURE__ */ new Set([")", "]", "}"]);
var OPERATORS = /* @__PURE__ */ new Set(["+", "-", "*", "/", "="]);
var CONSTANT_COMMANDS = /* @__PURE__ */ new Set(["pi", "circ"]);
var MULTIPLY_COMMANDS = /* @__PURE__ */ new Set(["cdot", "times"]);
var pairCode = (a, b) => {
  if (a !== "/") return null;
  if (b === "*") return "E_AMBIGUOUS_DIV_MUL";
  if (b === "/") return "E_AMBIGUOUS_DIV_DIV";
  return null;
};
var pairMessage = (_a, b) => {
  if (b === "*") {
    return '"a/b*c" is ambiguous: group the division before multiplying, e.g. (a/b)*c, or group the divisor, e.g. a/(b*c)';
  }
  return '"a/b/c" is ambiguous: group it as (a/b)/c or a/(b*c)';
};
var LayerParser = class {
  constructor(toks, options, diagnostics) {
    this.toks = toks;
    this.options = options;
    this.diagnostics = diagnostics;
    this.pos = 0;
    /** Symbols local to an enclosing big operator (`\sum_{i=…}`'s `i`). */
    this.localSymbols = /* @__PURE__ */ new Set();
  }
  atEnd() {
    return this.pos >= this.toks.length;
  }
  /**
   * Parse the token range until an unmatched closer or a `,` separator.
   * `termOnly` stops at a binary `+`/`-` so a big-operator body stays at
   * term level (`\sum i + 1` is `(Σ i) + 1`).
   */
  parseLayer(path2, termOnly = false) {
    const layer = { path: path2, operands: [], ops: [] };
    let lastWasOperand = false;
    let pendingNegate = false;
    for (; ; ) {
      const tok = this.toks[this.pos];
      if (tok === void 0) break;
      if (tok.t === "op" && (CLOSERS.has(tok.v) || tok.v === "," || tok.v === "|")) break;
      const expectingOperand = layer.operands.length === 0 || layer.ops.length >= layer.operands.length;
      if (termOnly && !expectingOperand && tok.t === "op" && (tok.v === "+" || tok.v === "-")) {
        break;
      }
      const afterSign = this.toks[this.pos + 1];
      if (tok.t === "op" && (tok.v === "+" || tok.v === "-") && afterSign?.t === "op" && CLOSERS.has(afterSign.v)) {
        this.pos++;
        if (lastWasOperand) layer.ops.push({ op: "*", implicit: true });
        layer.operands.push({ kind: "atom", text: tok.v });
        lastWasOperand = true;
        continue;
      }
      if (tok.t === "op" && (tok.v === "+" || tok.v === "-") && expectingOperand && this.startsOperandAt(this.pos + 1)) {
        if (tok.v === "-") pendingNegate = !pendingNegate;
        this.pos++;
        continue;
      }
      if (tok.t === "op" && OPERATORS.has(tok.v)) {
        this.pos++;
        layer.ops.push({ op: tok.v, implicit: false });
        lastWasOperand = false;
        continue;
      }
      if (tok.t === "cmd" && MULTIPLY_COMMANDS.has(tok.v)) {
        this.pos++;
        layer.ops.push({ op: "*", implicit: false });
        lastWasOperand = false;
        continue;
      }
      if (!this.startsOperandAt(this.pos)) {
        throw new StructureError(`unexpected "${describeToken(tok)}"`);
      }
      if (lastWasOperand) layer.ops.push({ op: "*", implicit: true });
      const index = layer.operands.length;
      let operand = this.parseOperand([...path2, index]);
      if (pendingNegate) operand = { kind: "neg", body: operand };
      pendingNegate = false;
      layer.operands.push(operand);
      lastWasOperand = true;
    }
    if (layer.operands.length === 0) throw new StructureError("missing operand");
    if (layer.ops.length >= layer.operands.length) {
      throw new StructureError("expression ends with an operator");
    }
    return layer;
  }
  startsOperandAt(index) {
    const tok = this.toks[index];
    if (tok === void 0) return false;
    if (tok.t === "num" || tok.t === "id" || tok.t === "ref") return true;
    if (tok.t === "op") return tok.v === "(" || tok.v === "[" || tok.v === "{";
    if (tok.t === "cmd") return !MULTIPLY_COMMANDS.has(tok.v);
    return false;
  }
  parseOperand(path2) {
    let base = this.parsePrimary(path2);
    while (this.isOp("!")) {
      this.pos++;
      base = { kind: "fact", body: base };
    }
    if (this.isOp("^")) {
      const exponents = [];
      const power = { kind: "power", base, exponents };
      while (this.isOp("^")) {
        this.pos++;
        exponents.push(this.parseExponent([...path2, exponents.length]));
      }
      base = power;
    }
    return base;
  }
  /** The operand after `^`. May be signed, grouped, or a fraction/root. */
  parseExponent(path2) {
    if (this.isOp("-") || this.isOp("+")) {
      this.pos++;
      return this.parseExponent(path2);
    }
    return this.parsePrimary(path2);
  }
  parsePrimary(path2) {
    const tok = this.toks[this.pos];
    if (tok === void 0) throw new StructureError("missing operand");
    if (tok.t === "num") {
      this.pos++;
      return { kind: "atom", text: String(tok.v) };
    }
    if (tok.t === "id") {
      this.pos++;
      const name = this.subscriptedName(tok.v);
      this.checkSymbol(name, path2, name === "e");
      return { kind: "atom", text: name, symbol: name };
    }
    if (tok.t === "ref") {
      this.pos++;
      const name = this.subscriptedName(tok.v);
      this.checkSymbol(name, path2, false);
      return { kind: "atom", text: `\\var{${name}}`, symbol: name };
    }
    if (tok.t === "op" && (tok.v === "(" || tok.v === "[" || tok.v === "{")) {
      this.pos++;
      const inner = this.parseLayer(path2);
      this.expectCloser(tok.v);
      return { kind: "group", layer: inner };
    }
    if (tok.t === "op" && CLOSERS.has(tok.v)) {
      throw new StructureError(`unexpected "${tok.v}"`);
    }
    if (tok.t === "op") {
      throw new StructureError(`unexpected "${tok.v}"`);
    }
    if (tok.t === "cmd") {
      return this.parseCommand(tok.v, path2);
    }
    throw new StructureError(`unexpected "${describeToken(tok)}"`);
  }
  /** Merge a trailing `_sub` / `_{sub}` into the identifier. */
  subscriptedName(base) {
    if (!this.isOp("_")) return base;
    this.pos++;
    const tok = this.toks[this.pos];
    if (tok && (tok.t === "id" || tok.t === "ref" || tok.t === "num")) {
      this.pos++;
      return `${base}_${tok.v}`;
    }
    if (this.isOp("{")) {
      this.pos++;
      let sub = "";
      while (!this.isOp("}")) {
        const inner = this.toks[this.pos];
        if (!inner) throw new StructureError('missing "}" in subscript');
        sub += String(inner.v);
        this.pos++;
      }
      this.pos++;
      if (sub === "") throw new StructureError("empty subscript");
      return `${base}_${sub}`;
    }
    throw new StructureError('expected a subscript after "_"');
  }
  /**
   * `\sum_{i=a}^{b} body` / `\prod_{i=a}^{b} body`. The index is local to
   * the operator, and the body stays at term level.
   */
  parseBigOperator(name, path2) {
    if (!this.isOp("_")) {
      throw new StructureError(`\\${name} needs a lower limit: \\${name}_{i=1}^{n}`);
    }
    const open = this.toks[this.pos + 1];
    const indexTok = this.toks[this.pos + 2];
    if (open?.t !== "op" || open.v !== "{" || !indexTok || indexTok.t !== "id") {
      throw new StructureError(
        `\\${name}: the lower limit must start with an index, e.g. _{i=1}`
      );
    }
    const index = indexTok.v;
    this.localSymbols.add(index);
    this.pos++;
    const lower = this.parseBracedGroup([...path2, 0]);
    if (lower.ops[0]?.op !== "=") {
      throw new StructureError(
        `\\${name}: the lower limit must be index=value, e.g. _{i=1}`
      );
    }
    if (!this.isOp("^")) {
      throw new StructureError(`\\${name} needs an upper limit: \\${name}_{i=1}^{n}`);
    }
    this.pos++;
    const upper = this.parseBracedGroup([...path2, 1]);
    if (!this.startsOperandAt(this.pos)) {
      throw new StructureError(`\\${name} has no body`);
    }
    const body = this.parseLayer([...path2, 2], true);
    return { kind: "bigop", name, index, lower, upper, body };
  }
  /** Index just past the current term, respecting nested brackets. */
  bodyEnd() {
    let depth = 0;
    let i = this.pos;
    while (i < this.toks.length) {
      const token = this.toks[i];
      if (token.t === "op") {
        if (token.v === "(" || token.v === "[" || token.v === "{") depth++;
        else if (token.v === ")" || token.v === "]" || token.v === "}") {
          if (depth === 0) break;
          depth--;
        } else if (depth === 0 && (token.v === "+" || token.v === "-" || token.v === "," || token.v === "=")) {
          break;
        }
      }
      i++;
    }
    return i;
  }
  trailingDifferential(end) {
    const name = this.toks[end - 1];
    const d = this.toks[end - 2];
    if (d?.t === "id" && d.v === "d" && name !== void 0 && (name.t === "id" || name.t === "ref") && end - 2 > this.pos) {
      return { index: end - 2, name: name.v };
    }
    return null;
  }
  /** Detect `\frac{d}{dx}` / `\frac{d^{n}}{dx^{n}}`. */
  derivativeSpec() {
    const toks = this.toks;
    const p = this.pos;
    if (!(toks[p]?.t === "op" && toks[p].v === "{")) return null;
    if (!(toks[p + 1]?.t === "id" && toks[p + 1].v === "d")) return null;
    let order = 1;
    let after = p + 2;
    if (toks[after]?.t === "op" && toks[after].v === "^") {
      if (!(toks[after + 1]?.t === "op" && toks[after + 1].v === "{")) return null;
      const value = toks[after + 2];
      if (!value || value.t !== "num") return null;
      order = value.v;
      if (!(toks[after + 3]?.t === "op" && toks[after + 3].v === "}")) return null;
      after += 4;
    }
    if (!(toks[after]?.t === "op" && toks[after].v === "}")) return null;
    after++;
    if (!(toks[after]?.t === "op" && toks[after].v === "{")) return null;
    if (!(toks[after + 1]?.t === "id" && toks[after + 1].v === "d")) return null;
    const variableToken = toks[after + 2];
    if (!variableToken || variableToken.t !== "id" && variableToken.t !== "ref") {
      return null;
    }
    const variable = variableToken.v;
    after += 3;
    let denominatorOrder = 1;
    if (toks[after]?.t === "op" && toks[after].v === "^") {
      if (!(toks[after + 1]?.t === "op" && toks[after + 1].v === "{")) return null;
      const value = toks[after + 2];
      if (!value || value.t !== "num") return null;
      denominatorOrder = value.v;
      if (!(toks[after + 3]?.t === "op" && toks[after + 3].v === "}")) return null;
      after += 4;
    }
    if (!(toks[after]?.t === "op" && toks[after].v === "}")) return null;
    after++;
    if (denominatorOrder !== order) return null;
    return { variable, order, after };
  }
  /** `\frac{d}{dx} body \bigg|_{x=a}` — derivative at a point. */
  parseDerivative(path2) {
    const spec = this.derivativeSpec();
    if (!spec) throw new StructureError("expected a derivative fraction");
    this.localSymbols.add(spec.variable);
    this.pos = spec.after;
    if (!this.startsOperandAt(this.pos)) {
      throw new StructureError(`\\frac{d}{d${spec.variable}} has no body`);
    }
    const body = this.parseLayer([...path2, 0], true);
    let lower;
    if (this.isOp("|")) {
      this.pos++;
      if (!this.isOp("_")) {
        throw new StructureError("the evaluation bar must be written |_{x=a}");
      }
      this.pos++;
      const first = this.toks[this.pos + 1];
      if (first?.t === "id") this.localSymbols.add(first.v);
      lower = this.parseBracedGroup([...path2, 1]);
    }
    return { kind: "bigop", name: "diff", index: spec.variable, lower, body };
  }
  /**
   * `\int_{a}^{b} …`, `\lim_{x \to a} …` — evaluated numerically at run
   * time. Bound variables are local, like a sum index.
   */
  parseCalculus(name, path2) {
    let lower;
    let upper;
    let slot = 0;
    let explicitVariable;
    if (this.isOp("_")) {
      const open = this.toks[this.pos + 1];
      const first = this.toks[this.pos + 2];
      const after = this.toks[this.pos + 3];
      if (open?.t === "op" && open.v === "{" && first?.t === "id") {
        if (name === "lim") {
          this.localSymbols.add(first.v);
        } else if (after?.t === "op" && after.v === "=") {
          explicitVariable = first.v;
          this.localSymbols.add(first.v);
        }
      }
      this.pos++;
      lower = this.parseBracedGroup([...path2, slot++]);
    }
    if (this.isOp("^")) {
      this.pos++;
      upper = this.parseBracedGroup([...path2, slot++]);
    }
    if (!this.startsOperandAt(this.pos)) {
      throw new StructureError(`\\${name} has no body`);
    }
    let body;
    if (name === "int") {
      const end = this.bodyEnd();
      const differential = this.trailingDifferential(end);
      if (differential && (explicitVariable === void 0 || differential.name === explicitVariable)) {
        this.localSymbols.add(differential.name);
        const full = this.toks;
        try {
          this.toks = full.slice(0, differential.index);
          body = this.parseLayer([...path2, slot], true);
        } finally {
          this.toks = full;
          this.pos = end;
        }
      } else {
        body = this.parseLayer([...path2, slot], true);
      }
    } else {
      body = this.parseLayer([...path2, slot], true);
    }
    return { kind: "bigop", name, lower, upper, body };
  }
  parseCommand(name, path2) {
    this.pos++;
    if (CONSTANT_COMMANDS.has(name)) {
      return { kind: "atom", text: `\\${name}` };
    }
    if (MULTIPLY_COMMANDS.has(name)) {
      throw new StructureError(`\\${name} can only appear between two expressions`);
    }
    if (name === "frac") {
      if (this.derivativeSpec() !== null) return this.parseDerivative(path2);
      const num = this.parseBracedGroup([...path2, 0]);
      const den = this.parseBracedGroup([...path2, 1]);
      return { kind: "fraction", num, den };
    }
    if (name === "sqrt") {
      if (this.isOp("[")) {
        this.pos++;
        const index = this.parseLayer([...path2, 0]);
        this.expectCloser("[");
        const arg = this.parseBracedGroup([...path2, 1]);
        return { kind: "root", arg, index };
      }
      return { kind: "root", arg: this.parseBracedGroup([...path2, 0]) };
    }
    if (name === "binom") {
      if (this.isOp("(")) {
        return { kind: "call", name, args: this.parseParenArgs(path2) };
      }
      return {
        kind: "call",
        name,
        args: [this.parseBracedGroup([...path2, 0]), this.parseBracedGroup([...path2, 1])]
      };
    }
    if (name === "C" || name === "P") {
      if (!this.isOp("(")) throw new StructureError(`\\${name} requires (n, r)`);
      return { kind: "call", name, args: this.parseParenArgs(path2) };
    }
    if (BIG_OPERATORS.has(name)) {
      return this.parseBigOperator(name, path2);
    }
    if (CALCULUS_COMMANDS.has(name)) {
      return this.parseCalculus(name, path2);
    }
    if (LATEX_SYMBOL_COMMANDS.has(name)) {
      return { kind: "atom", text: `\\${name}` };
    }
    const known = this.options.knownFunctions ?? MATH_FUNCTIONS;
    if (!known.has(name) && !MATH_FUNCTIONS.has(name)) {
      this.diagnostics.push({
        status: "parse-error",
        code: "E_UNKNOWN_FUNCTION",
        message: `unknown function \\${name}`,
        path: path2,
        symbol: name
      });
      if (this.isOp("(")) this.parseParenArgs(path2);
      return { kind: "atom", text: `\\${name}` };
    }
    if (!this.isOp("(")) throw new StructureError(`\\${name} requires a parenthesised argument`);
    return { kind: "call", name, args: this.parseParenArgs(path2) };
  }
  parseBracedGroup(path2) {
    if (!this.isOp("{")) throw new StructureError("expected a braced argument");
    this.pos++;
    const inner = this.parseLayer(path2);
    this.expectCloser("{");
    return inner;
  }
  parseParenArgs(path2) {
    this.pos++;
    const args = [];
    for (; ; ) {
      args.push(this.parseLayer([...path2, args.length]));
      if (this.isOp(",")) {
        this.pos++;
        continue;
      }
      break;
    }
    this.expectCloser("(");
    return args;
  }
  expectCloser(open) {
    const tok = this.toks[this.pos];
    const want = open === "(" ? ")" : open === "[" ? "]" : "}";
    if (tok?.t === "op" && tok.v === want) {
      this.pos++;
      return;
    }
    throw new StructureError(`expected "${want}"`);
  }
  isOp(v) {
    const tok = this.toks[this.pos];
    return tok !== void 0 && tok.t === "op" && tok.v === v;
  }
  checkSymbol(symbol, path2, allowEuler) {
    const known = this.options.knownSymbols;
    if (known === void 0) return;
    if (this.localSymbols.has(symbol)) return;
    if (known.has(symbol)) return;
    if (allowEuler && !known.has("e")) return;
    this.diagnostics.push({
      status: "parse-error",
      code: "E_UNKNOWN_SYMBOL",
      message: `unknown symbol "${symbol}" \u2014 declare it above this line in ## DEFINITIONS`,
      path: path2,
      symbol
    });
  }
};
function describeToken(tok) {
  if (tok.t === "cmd") return `\\${tok.v}`;
  return String(tok.v);
}
function validateLayer(layer, diagnostics, opts) {
  for (const operand of layer.operands) {
    switch (operand.kind) {
      case "neg":
        validateOperand(operand.body, diagnostics);
        break;
      case "fact":
        validateOperand(operand.body, diagnostics);
        break;
      case "group":
        validateLayer(operand.layer, diagnostics);
        break;
      case "fraction":
        validateLayer(operand.num, diagnostics);
        validateLayer(operand.den, diagnostics);
        break;
      case "root":
        if (operand.index) validateLayer(operand.index, diagnostics);
        validateLayer(operand.arg, diagnostics);
        break;
      case "call":
        for (const arg of operand.args) validateLayer(arg, diagnostics);
        break;
      case "bigop":
        if (operand.lower) validateLayer(operand.lower, diagnostics);
        if (operand.upper) validateLayer(operand.upper, diagnostics);
        validateLayer(operand.body, diagnostics, { suppressPowerBoundary: true });
        break;
      case "power":
        validateOperandLayer(operand, diagnostics);
        break;
      default:
        break;
    }
  }
  for (let i = 0; i < layer.ops.length - 1; i++) {
    const a = layer.ops[i];
    const b = layer.ops[i + 1];
    const code = pairCode(a.op, b.op);
    if (code) {
      diagnostics.push({
        status: "ambiguous",
        code,
        message: pairMessage(a.op, b.op),
        path: layer.path,
        operatorPair: [a.op, b.op]
      });
    }
  }
  if (!opts?.suppressPowerBoundary) {
    for (let i = 0; i < layer.operands.length; i++) {
      const operand = layer.operands[i];
      if (operand?.kind !== "power") continue;
      const last = operand.exponents[operand.exponents.length - 1];
      const followedBy = layer.ops[i];
      const precededBy = i > 0 ? layer.ops[i - 1] : void 0;
      if (followedBy && last?.kind !== "group") {
        diagnostics.push({
          status: "ambiguous",
          code: "E_AMBIGUOUS_EXPONENT_BOUNDARY",
          message: `power followed by "${followedBy.op}" at layer ${formatPath(layer.path)}: group the exponent, e.g. a^(b), or the whole power, e.g. (a^b)`,
          path: layer.path,
          operatorPair: ["^", followedBy.op]
        });
      }
      if (precededBy?.op === "/" && operand.base.kind !== "group") {
        diagnostics.push({
          status: "ambiguous",
          code: "E_AMBIGUOUS_EXPONENT_BOUNDARY",
          message: `"/" before an ungrouped power at layer ${formatPath(layer.path)}: write a/(b^c) or (a/b)^c`,
          path: layer.path,
          operatorPair: ["/", "^"]
        });
      }
    }
  }
}
function validateOperandLayer(operand, diagnostics) {
  validateOperand(operand.base, diagnostics);
  for (const exp of operand.exponents) validateOperand(exp, diagnostics);
}
function validateOperand(operand, diagnostics) {
  switch (operand.kind) {
    case "neg":
      validateOperand(operand.body, diagnostics);
      break;
    case "fact":
      validateOperand(operand.body, diagnostics);
      break;
    case "group":
      validateLayer(operand.layer, diagnostics);
      break;
    case "fraction":
      validateLayer(operand.num, diagnostics);
      validateLayer(operand.den, diagnostics);
      break;
    case "root":
      if (operand.index) validateLayer(operand.index, diagnostics);
      validateLayer(operand.arg, diagnostics);
      break;
    case "call":
      for (const arg of operand.args) validateLayer(arg, diagnostics);
      break;
    case "bigop":
      if (operand.lower) validateLayer(operand.lower, diagnostics);
      if (operand.upper) validateLayer(operand.upper, diagnostics);
      validateLayer(operand.body, diagnostics, { suppressPowerBoundary: true });
      break;
    case "power":
      validateOperandLayer(operand, diagnostics);
      break;
    default:
      break;
  }
}
function formatPath(path2) {
  return `[${path2.join(",")}]`;
}
var comparePath = (a, b) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) return d;
  }
  return a.length - b.length;
};
function analyzeExpression(input, options = {}) {
  const source = input.trim();
  if (source === "") {
    return {
      status: "parse-error",
      diagnostics: [
        {
          status: "parse-error",
          code: "E_EMPTY",
          message: "empty expression",
          path: []
        }
      ]
    };
  }
  let toks;
  try {
    toks = tokenize(source);
  } catch (e) {
    return {
      status: "parse-error",
      diagnostics: [
        {
          status: "parse-error",
          code: "E_PARSE",
          message: e.message,
          path: []
        }
      ]
    };
  }
  const diagnostics = [];
  let root;
  try {
    const parser = new LayerParser(toks, options, diagnostics);
    root = parser.parseLayer([]);
    if (!parser.atEnd()) {
      throw new StructureError("unexpected trailing input");
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (diagnostics.length === 0) {
      diagnostics.push({
        status: "parse-error",
        code: "E_PARSE",
        message,
        path: []
      });
    }
    return { status: "parse-error", diagnostics: sortDiagnostics(diagnostics) };
  }
  validateLayer(root, diagnostics);
  const sorted = sortDiagnostics(diagnostics);
  const status = sorted.some((d) => d.status === "ambiguous") ? "ambiguous" : sorted.length > 0 ? "parse-error" : "valid";
  return { status, diagnostics: sorted };
}
function sortDiagnostics(diagnostics) {
  return diagnostics.map((d, index) => ({ d, index })).sort((a, b) => comparePath(a.d.path, b.d.path) || a.index - b.index).map((entry) => entry.d);
}
function firstDiagnostic(analysis) {
  return analysis.diagnostics[0];
}

// src/math/symbolic.ts
function flattenMul(nodes) {
  const out = [];
  for (const node of nodes) {
    if (node.k === "mul") out.push(...flattenMul(node.factors));
    else out.push(node);
  }
  return out;
}
var Parser2 = class {
  constructor(toks) {
    this.toks = toks;
    this.pos = 0;
  }
  run() {
    const node = this.expr();
    if (this.pos < this.toks.length) {
      throw new Error(`Unexpected trailing input near "${String(this.toks[this.pos].v)}"`);
    }
    return node;
  }
  is(type, value) {
    const token = this.toks[this.pos];
    return token !== void 0 && token.t === type && token.v === value;
  }
  expect(value) {
    if (!this.is("op", value)) throw new Error(`Expected "${value}"`);
    this.pos++;
  }
  startsFactor() {
    const token = this.toks[this.pos];
    if (!token) return false;
    if (token.t === "num" || token.t === "id" || token.t === "ref") return true;
    if (token.t === "op") return token.v === "(" || token.v === "{";
    return token.v !== "cdot" && token.v !== "times" && token.v !== "circ";
  }
  expr() {
    let left = this.term();
    for (; ; ) {
      if (this.is("op", "+") || this.is("op", "-")) {
        const op = this.toks[this.pos].v;
        this.pos++;
        left = { k: "add", op, left, right: this.term() };
      } else {
        return left;
      }
    }
  }
  term() {
    let node = this.unary();
    const factors = [node];
    for (; ; ) {
      if (this.is("cmd", "cdot") || this.is("cmd", "times") || this.is("op", "*")) {
        this.pos++;
        factors.push(this.unary());
      } else if (this.is("op", "/")) {
        this.pos++;
        const right = this.unary();
        node = factors.length === 1 ? { k: "div", num: node, den: right } : { k: "div", num: { k: "mul", factors }, den: right };
        factors.length = 0;
        factors.push(node);
        node = factors[0];
      } else if (this.startsFactor()) {
        factors.push(this.unary());
      } else {
        break;
      }
    }
    if (factors.length === 1) return factors[0];
    return { k: "mul", factors: flattenMul(factors) };
  }
  unary() {
    if (this.is("op", "-")) {
      this.pos++;
      return { k: "neg", value: this.unary() };
    }
    if (this.is("op", "+")) {
      this.pos++;
      return this.unary();
    }
    const base = this.atom();
    let value = base;
    while (this.is("op", "!")) {
      this.pos++;
      value = { k: "fact", value };
    }
    if (this.is("op", "^")) {
      this.pos++;
      if (this.is("op", "{") && this.toks[this.pos + 1]?.t === "cmd" && this.toks[this.pos + 1]?.v === "circ" && this.toks[this.pos + 2]?.t === "op" && this.toks[this.pos + 2]?.v === "}") {
        this.pos += 3;
        return { k: "degree", base: value };
      }
      return { k: "pow", base: value, exp: this.exponent() };
    }
    return value;
  }
  exponent() {
    if (this.is("op", "-")) {
      this.pos++;
      return { k: "neg", value: this.exponent() };
    }
    if (this.is("op", "{")) return this.group();
    if (this.is("op", "(")) return this.atom();
    const token = this.toks[this.pos];
    if (token && (token.t === "num" || token.t === "id" || token.t === "ref")) {
      return this.atom();
    }
    throw new Error("Bad exponent");
  }
  group() {
    this.expect("{");
    const node = this.expr();
    this.expect("}");
    return node;
  }
  parens() {
    this.expect("(");
    const node = this.expr();
    this.expect(")");
    return node;
  }
  /**
   * Merge a trailing `_sub` / `_{sub}` into the variable name, so `x_i` and
   * `x_{i+1}` render (and substitute) as one identifier.
   */
  subscriptedName(base) {
    if (!this.is("op", "_")) return base;
    this.pos++;
    const token = this.toks[this.pos];
    if (token && (token.t === "id" || token.t === "ref" || token.t === "num")) {
      this.pos++;
      return `${base}_${token.v}`;
    }
    if (this.is("op", "{")) {
      this.pos++;
      let sub = "";
      while (!this.is("op", "}")) {
        const inner = this.toks[this.pos];
        if (!inner) throw new Error('Missing "}" in subscript');
        sub += String(inner.v);
        this.pos++;
      }
      this.expect("}");
      if (sub === "") throw new Error("Empty subscript");
      return `${base}_${sub}`;
    }
    throw new Error('Expected a subscript after "_"');
  }
  /**
   * `\sum_{i=a}^{b} body` / `\prod_{i=a}^{b} body`. The body is a term, so
   * `\sum_{i=1}^{5} i + 1` renders as `(Σ i) + 1`.
   */
  bigOperator(name) {
    if (!this.is("op", "_")) {
      throw new Error(`\\${name} needs a lower limit: \\${name}_{i=1}^{n}`);
    }
    this.pos++;
    this.expect("{");
    const indexToken = this.toks[this.pos];
    if (!indexToken || indexToken.t !== "id") {
      throw new Error(`\\${name}: the lower limit must start with an index, e.g. _{i=1}`);
    }
    this.pos++;
    const index = indexToken.v;
    if (!this.is("op", "=")) {
      throw new Error(`\\${name}: the lower limit must be index=value, e.g. _{i=1}`);
    }
    this.pos++;
    const from = this.expr();
    this.expect("}");
    if (!this.is("op", "^")) {
      throw new Error(`\\${name} needs an upper limit: \\${name}_{i=1}^{n}`);
    }
    this.pos++;
    this.expect("{");
    const to = this.expr();
    this.expect("}");
    const body = this.term();
    return { k: "bigop", name, index, from, to, body };
  }
  /** Index just past the current term, respecting nested brackets. */
  bodyEnd() {
    let depth = 0;
    let i = this.pos;
    while (i < this.toks.length) {
      const token = this.toks[i];
      if (token.t === "op") {
        if (token.v === "(" || token.v === "[" || token.v === "{") depth++;
        else if (token.v === ")" || token.v === "]" || token.v === "}") {
          if (depth === 0) break;
          depth--;
        } else if (depth === 0 && (token.v === "+" || token.v === "-" || token.v === "," || token.v === "=" || token.v === "|")) {
          break;
        }
      }
      i++;
    }
    return i;
  }
  trailingDifferential(end) {
    const name = this.toks[end - 1];
    const d = this.toks[end - 2];
    if (d?.t === "id" && d.v === "d" && name !== void 0 && (name.t === "id" || name.t === "ref") && end - 2 > this.pos) {
      return { index: end - 2, name: name.v };
    }
    return null;
  }
  /** A limit point: like a term, but leaves a trailing `^{+}`/`^{-}` alone. */
  limitPoint() {
    let value = this.signedAtom();
    for (; ; ) {
      if (this.is("cmd", "cdot") || this.is("cmd", "times") || this.is("op", "*")) {
        this.pos++;
        value = { k: "mul", factors: flattenMul([value, this.signedAtom()]) };
      } else if (this.is("op", "/")) {
        this.pos++;
        value = { k: "div", num: value, den: this.signedAtom() };
      } else if (this.startsFactor()) {
        value = { k: "mul", factors: flattenMul([value, this.signedAtom()]) };
      } else {
        return value;
      }
    }
  }
  signedAtom() {
    if (this.is("op", "-")) {
      this.pos++;
      return { k: "neg", value: this.signedAtom() };
    }
    if (this.is("op", "+")) {
      this.pos++;
      return this.signedAtom();
    }
    return this.atom();
  }
  /** `\lim_{x \to a[^{\pm}]} body`. */
  limitOperator() {
    if (!this.is("op", "_")) {
      throw new Error("\\lim needs a limit: \\lim_{x \\to a}");
    }
    this.pos++;
    this.expect("{");
    const variableToken = this.toks[this.pos];
    if (!variableToken || variableToken.t !== "id" && variableToken.t !== "ref") {
      throw new Error("\\lim: the limit must start with a variable, e.g. _{x \\to 0}");
    }
    const variable = variableToken.v;
    this.pos++;
    if (!this.is("cmd", "to")) {
      throw new Error("\\lim: expected \\to, e.g. _{x \\to 0}");
    }
    this.pos++;
    const point = this.limitPoint();
    let side = 0;
    if (this.is("op", "^")) {
      this.pos++;
      const braced = this.is("op", "{");
      if (braced) this.pos++;
      const sign = this.toks[this.pos];
      if (sign?.t === "op" && (sign.v === "+" || sign.v === "-")) {
        side = sign.v === "+" ? 1 : -1;
        this.pos++;
      } else {
        throw new Error("\\lim: use ^{+} or ^{-} for a one-sided limit");
      }
      if (braced) this.expect("}");
    } else if (this.is("op", "+") || this.is("op", "-")) {
      side = this.toks[this.pos].v === "+" ? 1 : -1;
      this.pos++;
    }
    this.expect("}");
    const body = this.term();
    return { k: "limit", variable, point, side, body };
  }
  /**
   * Detect `\frac{d}{dx}` / `\frac{d^{n}}{dx^{n}}`. Returns the variable,
   * order, and the token index just after the denominator.
   */
  derivativeSpec() {
    const toks = this.toks;
    const p = this.pos;
    if (!(toks[p]?.t === "op" && toks[p].v === "{")) return null;
    if (!(toks[p + 1]?.t === "id" && toks[p + 1].v === "d")) return null;
    let order = 1;
    let after = p + 2;
    if (toks[after]?.t === "op" && toks[after].v === "^") {
      if (!(toks[after + 1]?.t === "op" && toks[after + 1].v === "{")) return null;
      const value = toks[after + 2];
      if (!value || value.t !== "num") return null;
      order = value.v;
      if (!(toks[after + 3]?.t === "op" && toks[after + 3].v === "}")) return null;
      after += 4;
    }
    if (!(toks[after]?.t === "op" && toks[after].v === "}")) return null;
    after++;
    if (!(toks[after]?.t === "op" && toks[after].v === "{")) return null;
    if (!(toks[after + 1]?.t === "id" && toks[after + 1].v === "d")) return null;
    const variableToken = toks[after + 2];
    if (!variableToken || variableToken.t !== "id" && variableToken.t !== "ref") {
      return null;
    }
    const variable = variableToken.v;
    after += 3;
    let denominatorOrder = 1;
    if (toks[after]?.t === "op" && toks[after].v === "^") {
      if (!(toks[after + 1]?.t === "op" && toks[after + 1].v === "{")) return null;
      const value = toks[after + 2];
      if (!value || value.t !== "num") return null;
      denominatorOrder = value.v;
      if (!(toks[after + 3]?.t === "op" && toks[after + 3].v === "}")) return null;
      after += 4;
    }
    if (!(toks[after]?.t === "op" && toks[after].v === "}")) return null;
    after++;
    if (denominatorOrder !== order) return null;
    return { variable, order, after };
  }
  isDerivativeFraction() {
    return this.derivativeSpec() !== null;
  }
  /** `\frac{d}{dx} body \bigg|_{x=a}`, or without a bar at the current value. */
  derivativeFraction() {
    const spec = this.derivativeSpec();
    if (!spec) throw new Error("Expected a derivative fraction");
    this.pos = spec.after;
    const body = this.term();
    let point = null;
    if (this.is("op", "|")) {
      this.pos++;
      this.expect("_");
      this.expect("{");
      const barVariable = this.toks[this.pos];
      if (!barVariable || barVariable.t !== "id" && barVariable.t !== "ref") {
        throw new Error("the evaluation bar must be written |_{x=a}");
      }
      this.pos++;
      if (barVariable.v !== spec.variable) {
        throw new Error(
          `the evaluation bar variable "${barVariable.v}" must match d${spec.variable}`
        );
      }
      if (!this.is("op", "=")) {
        throw new Error("the evaluation bar must be written |_{x=a}");
      }
      this.pos++;
      point = this.expr();
      this.expect("}");
    }
    return { k: "derivative", variable: spec.variable, point, order: spec.order, body };
  }
  /** `\int_{a}^{b} body dx` or `\int_{x=a}^{b} body`. */
  integralOperator() {
    if (!this.is("op", "_")) {
      throw new Error("\\int needs limits: \\int_{a}^{b} \u2026 dx");
    }
    this.pos++;
    this.expect("{");
    let variable;
    let from;
    const first = this.toks[this.pos];
    const equals = this.toks[this.pos + 1];
    if (first && (first.t === "id" || first.t === "ref") && equals?.t === "op" && equals.v === "=") {
      variable = first.v;
      this.pos += 2;
      from = this.expr();
    } else {
      from = this.expr();
    }
    this.expect("}");
    if (!this.is("op", "^")) {
      throw new Error("\\int needs an upper limit: \\int_{a}^{b} \u2026 dx");
    }
    this.pos++;
    this.expect("{");
    const to = this.expr();
    this.expect("}");
    const end = this.bodyEnd();
    const differential = this.trailingDifferential(end);
    let body;
    if (differential && (variable === void 0 || differential.name === variable)) {
      variable = differential.name;
      const full = this.toks;
      try {
        this.toks = full.slice(0, differential.index);
        body = this.term();
      } finally {
        this.toks = full;
        this.pos = end;
      }
    } else {
      body = this.term();
    }
    if (variable === void 0) {
      throw new Error(
        "\\int: include the differential, e.g. \\int_{0}^{1} x^{2}\\,dx, or write \\int_{x=0}^{1} \u2026"
      );
    }
    return { k: "integral", variable, from, to, body };
  }
  atom() {
    const token = this.toks[this.pos];
    if (!token) throw new Error("Unexpected end of expression");
    this.pos++;
    if (token.t === "num") return { k: "num", v: token.v };
    if (token.t === "id") {
      const name = this.subscriptedName(token.v);
      if (name === "e") return { k: "const", name: "e" };
      return { k: "var", name, explicit: false };
    }
    if (token.t === "ref") {
      return { k: "var", name: this.subscriptedName(token.v), explicit: true };
    }
    if (token.t === "op" && token.v === "(") {
      this.pos--;
      return this.parens();
    }
    if (token.t === "op" && token.v === "{") {
      this.pos--;
      return this.group();
    }
    if (token.t === "cmd") {
      if (token.v === "pi") return { k: "const", name: "pi" };
      if (token.v === "frac") {
        if (this.isDerivativeFraction()) return this.derivativeFraction();
        return { k: "div", num: this.group(), den: this.group() };
      }
      if (token.v === "sqrt") {
        let index;
        if (this.is("op", "[")) {
          this.pos++;
          index = this.expr();
          this.expect("]");
        }
        return { k: "sqrt", index, arg: this.group() };
      }
      if (token.v === "circ") {
        throw new Error("\\circ must be used as a superscript, e.g. 30^{\\circ}");
      }
      if (token.v === "sum" || token.v === "prod") {
        return this.bigOperator(token.v);
      }
      if (token.v === "lim") return this.limitOperator();
      if (token.v === "int") return this.integralOperator();
      if (EVAL_FUNC_ONE_ARG.has(token.v)) {
        return { k: "func", name: token.v, args: [this.parens()] };
      }
      if (EVAL_FUNC_TWO_ARG.has(token.v)) {
        this.expect("(");
        const first = this.expr();
        this.expect(",");
        const second = this.expr();
        this.expect(")");
        return { k: "func", name: token.v, args: [first, second] };
      }
      if (token.v === "binom") {
        if (this.is("op", "(")) {
          this.pos++;
          const n = this.expr();
          this.expect(",");
          const r = this.expr();
          this.expect(")");
          return { k: "binom", n, r };
        }
        return { k: "binom", n: this.group(), r: this.group() };
      }
      if (token.v === "C" || token.v === "P") {
        this.expect("(");
        const n = this.expr();
        this.expect(",");
        const r = this.expr();
        this.expect(")");
        return {
          k: "func",
          name: token.v,
          args: [n, r]
        };
      }
      if (token.v === "cdot" || token.v === "times") {
        throw new Error(`\\${token.v} can only appear between two expressions`);
      }
      throw new Error(`Unexpected "${token.v}"`);
    }
    throw new Error(`Unexpected "${token.v}"`);
  }
};
function substitute(node, env) {
  if (node.k === "var") {
    const value = env.get(node.name);
    return value === void 0 ? node : { k: "num", v: value };
  }
  switch (node.k) {
    case "num":
    case "const":
      return node;
    case "neg":
      return { k: "neg", value: substitute(node.value, env) };
    case "add":
      return {
        k: "add",
        op: node.op,
        left: substitute(node.left, env),
        right: substitute(node.right, env)
      };
    case "mul":
      return { k: "mul", factors: node.factors.map((f) => substitute(f, env)) };
    case "div":
      return {
        k: "div",
        num: substitute(node.num, env),
        den: substitute(node.den, env)
      };
    case "pow":
      return {
        k: "pow",
        base: substitute(node.base, env),
        exp: substitute(node.exp, env)
      };
    case "fact":
      return { k: "fact", value: substitute(node.value, env) };
    case "bigop": {
      const inner = new Map(env);
      inner.delete(node.index);
      return {
        k: "bigop",
        name: node.name,
        index: node.index,
        from: substitute(node.from, env),
        to: substitute(node.to, env),
        body: substitute(node.body, inner)
      };
    }
    case "limit": {
      const inner = new Map(env);
      inner.delete(node.variable);
      return {
        k: "limit",
        variable: node.variable,
        point: substitute(node.point, env),
        side: node.side,
        body: substitute(node.body, inner)
      };
    }
    case "integral": {
      const inner = new Map(env);
      inner.delete(node.variable);
      return {
        k: "integral",
        variable: node.variable,
        from: substitute(node.from, env),
        to: substitute(node.to, env),
        body: substitute(node.body, inner)
      };
    }
    case "derivative": {
      const inner = new Map(env);
      inner.delete(node.variable);
      return {
        k: "derivative",
        variable: node.variable,
        point: node.point ? substitute(node.point, env) : null,
        order: node.order,
        body: substitute(node.body, inner)
      };
    }
    case "func":
      return {
        k: "func",
        name: node.name,
        args: node.args.map((a) => substitute(a, env))
      };
    case "sqrt":
      return {
        k: "sqrt",
        index: node.index ? substitute(node.index, env) : void 0,
        arg: substitute(node.arg, env)
      };
    case "binom":
      return {
        k: "binom",
        n: substitute(node.n, env),
        r: substitute(node.r, env)
      };
    case "degree":
      return { k: "degree", base: substitute(node.base, env) };
  }
}
function numericValue(node) {
  if (node.k === "var" || node.k === "const" || node.k === "degree") return null;
  try {
    return evaluate(render(node), {});
  } catch {
    return null;
  }
}
function simplify(node) {
  switch (node.k) {
    case "num":
    case "var":
    case "const":
      return node;
    case "neg": {
      const value = simplify(node.value);
      if (value.k === "num") return { k: "num", v: -value.v };
      if (value.k === "neg") return value.value;
      const n = numericValue(value);
      return n === null ? { k: "neg", value } : { k: "num", v: -n };
    }
    case "add": {
      const left = simplify(node.left);
      const right = simplify(node.right);
      if (left.k === "num" && right.k === "num") {
        return {
          k: "num",
          v: node.op === "+" ? left.v + right.v : left.v - right.v
        };
      }
      if (left.k === "num" && left.v === 0) return right;
      if (right.k === "num" && right.v === 0) return left;
      return { k: "add", op: node.op, left, right };
    }
    case "mul": {
      const factors = flattenMul(node.factors.map(simplify));
      let coefficient = 1;
      const symbolic = [];
      for (const factor of factors) {
        if (factor.k === "num") coefficient *= factor.v;
        else symbolic.push(factor);
      }
      if (coefficient === 0) return { k: "num", v: 0 };
      if (symbolic.length === 0) return { k: "num", v: coefficient };
      symbolic.sort((a, b) => {
        const rank = (n) => n.k === "var" && n.explicit ? 1 : 0;
        return rank(a) - rank(b);
      });
      if (coefficient === 1 && symbolic.length === 1) return symbolic[0];
      return {
        k: "mul",
        factors: coefficient === 1 ? symbolic : [{ k: "num", v: coefficient }, ...symbolic]
      };
    }
    case "div": {
      const num = simplify(node.num);
      const den = simplify(node.den);
      if (den.k === "num" && den.v === 1) return num;
      if (num.k === "num" && num.v === 0) return { k: "num", v: 0 };
      return { k: "div", num, den };
    }
    case "pow": {
      const base = simplify(node.base);
      const exp = simplify(node.exp);
      if (exp.k === "num" && exp.v === 0) return { k: "num", v: 1 };
      if (exp.k === "num" && exp.v === 1) return base;
      const n = numericValue({ k: "pow", base, exp });
      return n === null ? { k: "pow", base, exp } : { k: "num", v: n };
    }
    case "fact": {
      const value = simplify(node.value);
      const n = numericValue({ k: "fact", value });
      return n === null ? { k: "fact", value } : { k: "num", v: n };
    }
    case "bigop": {
      const from = simplify(node.from);
      const to = simplify(node.to);
      const body = simplify(node.body);
      const n = numericValue({ k: "bigop", name: node.name, index: node.index, from, to, body });
      if (n === null || !Number.isFinite(n)) {
        return { k: "bigop", name: node.name, index: node.index, from, to, body };
      }
      return { k: "num", v: n };
    }
    case "limit": {
      const point = simplify(node.point);
      const body = simplify(node.body);
      const folded = { k: "limit", variable: node.variable, point, side: node.side, body };
      const n = numericValue(folded);
      return n === null || !Number.isFinite(n) ? folded : { k: "num", v: n };
    }
    case "integral": {
      const from = simplify(node.from);
      const to = simplify(node.to);
      const body = simplify(node.body);
      const folded = { k: "integral", variable: node.variable, from, to, body };
      const n = numericValue(folded);
      return n === null || !Number.isFinite(n) ? folded : { k: "num", v: n };
    }
    case "derivative": {
      const point = node.point ? simplify(node.point) : null;
      const body = simplify(node.body);
      const folded = {
        k: "derivative",
        variable: node.variable,
        point,
        order: node.order,
        body
      };
      const n = numericValue(folded);
      return n === null || !Number.isFinite(n) ? folded : { k: "num", v: n };
    }
    case "func": {
      const args = node.args.map(simplify);
      const n = numericValue({ k: "func", name: node.name, args });
      return n === null ? { k: "func", name: node.name, args } : { k: "num", v: n };
    }
    case "sqrt": {
      const arg = simplify(node.arg);
      const index = node.index ? simplify(node.index) : void 0;
      const n = numericValue({ k: "sqrt", index, arg });
      return n === null ? { k: "sqrt", index, arg } : { k: "num", v: n };
    }
    case "binom": {
      const nNode = simplify(node.n);
      const rNode = simplify(node.r);
      const n = numericValue({ k: "binom", n: nNode, r: rNode });
      return n === null ? { k: "binom", n: nNode, r: rNode } : { k: "num", v: n };
    }
    case "degree":
      return { k: "degree", base: simplify(node.base) };
  }
}
function precedence(node) {
  switch (node.k) {
    case "add":
    case "bigop":
    case "limit":
    case "integral":
    case "derivative":
      return 1;
    case "mul":
    case "div":
      return 2;
    case "pow":
      return 3;
    case "neg":
      return 4;
    default:
      return 5;
  }
}
function render(node, parent = 0) {
  let text;
  let prec = precedence(node);
  switch (node.k) {
    case "num":
      text = fmt(node.v);
      break;
    case "var":
      text = latexIdentifier(node.name);
      break;
    case "const":
      text = node.name === "pi" ? "\\pi" : "e";
      break;
    case "neg":
      text = `-${render(node.value, 4)}`;
      break;
    case "add":
      text = `${render(node.left, 1)} ${node.op} ${render(node.right, 1)}`;
      break;
    case "mul": {
      const parts = [];
      for (const factor of node.factors) {
        const negative = factor.k === "num" && factor.v < 0;
        if (negative) {
          parts.push(`-${render({ k: "num", v: Math.abs(factor.v) }, 5)}`);
        } else {
          parts.push(render(factor, factor.k === "add" ? 2 : 0));
        }
      }
      text = parts.join("");
      break;
    }
    case "div":
      text = `\\frac{${render(node.num)}}{${render(node.den)}}`;
      break;
    case "pow":
      text = `${render(node.base, 3)}^{${render(node.exp)}}`;
      break;
    case "fact":
      text = `${render(node.value, 5)}!`;
      break;
    case "bigop":
      text = `\\${node.name}_{${latexIdentifier(node.index)}=${render(node.from)}}^{${render(node.to)}} ${render(node.body, 2)}`;
      break;
    case "limit": {
      const target = node.side === 0 ? render(node.point) : `${render(node.point)}^{${node.side > 0 ? "+" : "-"}}`;
      text = `\\lim_{${latexIdentifier(node.variable)} \\to ${target}} ${render(node.body, 2)}`;
      break;
    }
    case "integral":
      text = `\\int_{${render(node.from)}}^{${render(node.to)}} ${render(node.body, 2)}\\,d${latexIdentifier(node.variable)}`;
      break;
    case "derivative": {
      const variable = latexIdentifier(node.variable);
      const numerator = node.order === 1 ? "d" : `d^{${node.order}}`;
      const denominator = node.order === 1 ? `d${variable}` : `d${variable}^{${node.order}}`;
      const fraction = `\\frac{${numerator}}{${denominator}} ${render(node.body, 2)}`;
      text = node.point === null ? fraction : `${fraction}\\bigg|_{${variable}=${render(node.point)}}`;
      break;
    }
    case "func":
      text = latexCall(node.name, node.args.map((a) => render(a)));
      break;
    case "sqrt":
      text = node.index ? `\\sqrt[${render(node.index)}]{${render(node.arg)}}` : `\\sqrt{${render(node.arg)}}`;
      break;
    case "binom":
      text = `\\binom{${render(node.n)}}{${render(node.r)}}`;
      break;
    case "degree":
      text = `${render(node.base, 3)}^{\\circ}`;
      break;
  }
  if (prec < parent) return `(${text})`;
  return text;
}
function renderExpression(source, options) {
  const parsed = new Parser2(tokenize(source)).run();
  return render(simplify(substitute(parsed, options.values)));
}
function evaluateExpression(source, values, args) {
  const env = /* @__PURE__ */ new Map();
  for (const arg of args) {
    const value = values[arg];
    if (typeof value !== "number") return null;
    env.set(arg, value);
  }
  try {
    const parsed = new Parser2(tokenize(expandExpressionSource(source, values))).run();
    const rendered = render(simplify(substitute(parsed, env)));
    const result = evaluate(rendered, {});
    return Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}
function expandExpressionSource(source, values) {
  return source.replace(
    /<<rv:(?:val|values):([^>]*?)>>/g,
    (whole, raw) => {
      const value = values[raw.trim()];
      return typeof value === "number" ? `(${fmt(value)})` : whole;
    }
  );
}

// src/parser/placeholders.ts
function isQuantityValue2(value) {
  return typeof value === "object" && value !== null && "canonical" in value && "unit" in value;
}
function isUnitValue(value) {
  return typeof value === "object" && value !== null && "unit" in value && "factors" in value.unit;
}
function isUnitExpr(value) {
  return typeof value === "object" && value !== null && "factors" in value;
}
function unitText(unit2, prefix2, math) {
  return math ? describeUnitLatex(unit2, prefix2) : describeUnitWithPrefix(unit2, prefix2);
}
function placeholderText(value, math = false) {
  if (isQuantityValue2(value)) return fmtQuantityValue(value, 3, { math });
  if (isUnitValue(value)) return unitText(value.unit, value.prefix, math);
  if (isUnitExpr(value)) return unitText(value, void 0, math);
  return typeof value === "string" ? value : fmt(value);
}
function formattedText(value, math) {
  if (value === void 0) return void 0;
  return typeof value === "function" ? value(math) : value;
}
var MARK_START = "";
var MARK_END = "";
var DISP_START = "";
var DISP_END = "";
var DISPLAY_TRANSFORMS = {
  // Standard LaTeX; `\abs` is not defined by MathJax or KaTeX.
  abs: (inner) => `\\left|${inner}\\right|`
};
function prettySource(src) {
  let out = "";
  let i = 0;
  while (i < src.length) {
    let matched = false;
    if (src.charAt(i) === "\\") {
      for (const kw of ["variable", "var"]) {
        const prefix2 = `\\${kw}{`;
        if (src.startsWith(prefix2, i)) {
          const closeIdx = src.indexOf("}", i + prefix2.length);
          if (closeIdx > 0) {
            out += latexIdentifier(src.slice(i + prefix2.length, closeIdx).trim());
            i = closeIdx + 1;
            matched = true;
            break;
          }
        }
      }
      if (matched) continue;
      for (const [cmd, transform] of Object.entries(DISPLAY_TRANSFORMS)) {
        const prefix2 = `\\${cmd}(`;
        if (src.startsWith(prefix2, i)) {
          let depth = 1;
          let j = i + prefix2.length;
          while (j < src.length && depth > 0) {
            if (src.charAt(j) === "(") depth++;
            else if (src.charAt(j) === ")") depth--;
            j++;
          }
          if (depth === 0) {
            const inner = src.slice(i + prefix2.length, j - 1);
            out += transform(prettySource(inner));
            i = j;
            matched = true;
            break;
          }
        }
      }
    }
    if (!matched) {
      out += src.charAt(i);
      i++;
    }
  }
  return out;
}
function findMatching(src, start, open, close) {
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    if (src[i] === open) depth++;
    else if (src[i] === close) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}
function parseArgAt(src, i) {
  if (src[i] === "{") {
    const end = findMatching(src, i, "{", "}");
    if (end > 0) return [src.slice(i + 1, end), end + 1];
  }
  if (/[A-Za-z0-9]/.test(src[i] ?? "")) return [src[i], i + 1];
  if (src[i] === "\\") {
    const m = /^\\([A-Za-z]+)/.exec(src.slice(i));
    if (m) return ["\\" + m[1], i + m[0].length];
  }
  return ["", i];
}
function parseExpSub(src, i) {
  if (i >= src.length) return [null, i];
  const ch = src[i];
  if (ch !== "^" && ch !== "_") return [null, i];
  const [val, next] = parseArgAt(src, i + 1);
  return [{ type: ch === "^" ? "exp" : "sub", value: normalizeCluster(val) }, next];
}
function parseGroupAt(src, i) {
  if (src[i] !== "{") return [null, i];
  const end = findMatching(src, i, "{", "}");
  if (end < 0) return [null, i];
  return [src.slice(i + 1, end), end + 1];
}
function tokenizeSource(src) {
  const segments = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      segments.push({ type: "struct", text: ch });
      i++;
      continue;
    }
    if (ch === MARK_START) {
      const end = src.indexOf(MARK_END, i + 1);
      if (end > 0) {
        const inner = src.slice(i + 1, end);
        i = end + 1;
        const atom = { kind: "num", base: inner };
        const [suf, next] = parseExpSub(src, i);
        if (suf) {
          if (suf.type === "exp") atom.exp = suf.value;
          else atom.sub = suf.value;
          i = next;
          const [suf2, next2] = parseExpSub(src, i);
          if (suf2) {
            if (suf2.type === "exp" && !atom.exp) atom.exp = suf2.value;
            else if (suf2.type === "sub" && !atom.sub) atom.sub = suf2.value;
            i = next2;
          }
        }
        segments.push({ type: "atom", atom });
        continue;
      }
    }
    if (ch === DISP_START) {
      const end = src.indexOf(DISP_END, i + 1);
      if (end > 0) {
        const inner = src.slice(i + 1, end);
        i = end + 1;
        const atom = { kind: "var", base: inner, dyn: true };
        const [suf, next] = parseExpSub(src, i);
        if (suf) {
          if (suf.type === "exp") atom.exp = suf.value;
          else atom.sub = suf.value;
          i = next;
        }
        segments.push({ type: "atom", atom });
        continue;
      }
    }
    if (ch === "\\") {
      const m = /^\\([A-Za-z]+)/.exec(src.slice(i));
      if (!m) {
        segments.push({ type: "struct", text: src.slice(i, i + 2) });
        i += 2;
        continue;
      }
      const name = m[1];
      i += m[0].length;
      if (name === "pi") {
        const atom = { kind: "var", base: "\\pi" };
        const [suf, next] = parseExpSub(src, i);
        if (suf) {
          if (suf.type === "exp") atom.exp = suf.value;
          else atom.sub = suf.value;
          i = next;
        }
        segments.push({ type: "atom", atom });
        continue;
      }
      if (name === "var" || name === "variable") {
        const [inner, next] = parseGroupAt(src, i);
        if (inner !== null) {
          const atom = { kind: "var", base: inner };
          i = next;
          segments.push({ type: "atom", atom });
          continue;
        }
      }
      if (name === "frac" || name === "dfrac" || name === "tfrac") {
        const [num, next1] = parseGroupAt(src, i);
        if (num === null) {
          segments.push({ type: "struct", text: "\\" + name });
          continue;
        }
        const [den, next2] = parseGroupAt(src, next1);
        if (den === null) {
          segments.push({ type: "struct", text: "\\" + name + `{${normalizeCluster(num)}}` });
          i = next1;
          continue;
        }
        i = next2;
        segments.push({
          type: "struct",
          text: `\\frac{${normalizeCluster(num)}}{${normalizeCluster(den)}}`
        });
        continue;
      }
      if (name === "sqrt") {
        let index = null;
        if (src[i] === "[") {
          const end = src.indexOf("]", i);
          if (end > 0) {
            index = src.slice(i + 1, end);
            i = end + 1;
          }
        }
        const [arg, next] = parseGroupAt(src, i);
        if (arg === null) {
          segments.push({ type: "struct", text: "\\sqrt" });
          continue;
        }
        i = next;
        const normArg = normalizeCluster(arg);
        const normIdx = index !== null ? normalizeCluster(index) : null;
        segments.push({
          type: "struct",
          text: normIdx !== null ? `\\sqrt[${normIdx}]{${normArg}}` : `\\sqrt{${normArg}}`
        });
        continue;
      }
      if (DISPLAY_FUNC_WITH_PAREN.has(name) || DISPLAY_FUNC_WITH_PAREN_2ARG.has(name)) {
        if (src[i] === "(") {
          const end = findMatching(src, i, "(", ")");
          if (end > 0) {
            const inner = src.slice(i + 1, end);
            i = end + 1;
            segments.push({
              type: "struct",
              text: `\\${name}(${normalizeCluster(inner)})`
            });
            continue;
          }
        }
      }
      if (name === "binom") {
        if (src[i] === "{") {
          const [n, next1] = parseGroupAt(src, i);
          if (n !== null) {
            const [r, next2] = parseGroupAt(src, next1);
            if (r !== null) {
              i = next2;
              segments.push({
                type: "struct",
                text: `\\binom{${normalizeCluster(n)}}{${normalizeCluster(r)}}`
              });
              continue;
            }
          }
        } else if (src[i] === "(") {
          const end = findMatching(src, i, "(", ")");
          if (end > 0) {
            const inner = src.slice(i + 1, end);
            i = end + 1;
            segments.push({ type: "struct", text: `\\binom(${normalizeCluster(inner)})` });
            continue;
          }
        }
      }
      segments.push({ type: "struct", text: "\\" + name });
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      const m = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(i));
      if (!m) {
        segments.push({ type: "struct", text: ch });
        i++;
        continue;
      }
      i += m[0].length;
      const atom = { kind: "num", base: m[0] };
      const [suf, next] = parseExpSub(src, i);
      if (suf) {
        if (suf.type === "exp") atom.exp = suf.value;
        else atom.sub = suf.value;
        i = next;
        const [suf2, next2] = parseExpSub(src, i);
        if (suf2) {
          if (suf2.type === "exp" && !atom.exp) atom.exp = suf2.value;
          else if (suf2.type === "sub" && !atom.sub) atom.sub = suf2.value;
          i = next2;
        }
      }
      segments.push({ type: "atom", atom });
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      i++;
      const atom = { kind: "var", base: ch };
      const [suf, next] = parseExpSub(src, i);
      if (suf) {
        if (suf.type === "exp") atom.exp = suf.value;
        else atom.sub = suf.value;
        i = next;
        const [suf2, next2] = parseExpSub(src, i);
        if (suf2) {
          if (suf2.type === "exp" && !atom.exp) atom.exp = suf2.value;
          else if (suf2.type === "sub" && !atom.sub) atom.sub = suf2.value;
          i = next2;
        }
      }
      segments.push({ type: "atom", atom });
      continue;
    }
    if (ch === "{" || ch === "(" || ch === "[") {
      const close = ch === "{" ? "}" : ch === "(" ? ")" : "]";
      const end = findMatching(src, i, ch, close);
      if (end > 0) {
        const inner = src.slice(i + 1, end);
        i = end + 1;
        segments.push({
          type: "group",
          open: ch,
          inner: normalizeCluster(inner),
          close
        });
        continue;
      }
    }
    segments.push({ type: "struct", text: ch });
    i++;
  }
  return segments;
}
function renderAtom(a, wrap) {
  const exp = a.exp !== void 0 ? `^{${a.exp}}` : "";
  const sub = a.sub !== void 0 ? `_{${a.sub}}` : "";
  const base = wrap ? `(${a.base})` : a.base;
  return `${base}${exp}${sub}`;
}
function normalizeCluster(src) {
  const segments = tokenizeSource(src);
  if (segments.length === 0) return src;
  const output = [];
  let cluster = [];
  let prevNonAtomWasGroup = false;
  const flush = (nextIsGroup) => {
    if (cluster.length === 0) return;
    const numerics = cluster.filter((a) => a.kind === "num");
    const vars = cluster.filter((a) => a.kind === "var");
    const hasDyn = cluster.some((a) => a.dyn === true);
    const shouldWrapAll = numerics.length >= 2 || hasDyn;
    const singleNumericAdjacentToGroup = cluster.length === 1 && numerics.length === 1 && (prevNonAtomWasGroup || nextIsGroup);
    const reordered = [...numerics, ...vars];
    const rendered = reordered.map((a) => {
      const wrap = shouldWrapAll || singleNumericAdjacentToGroup && a.kind === "num";
      return renderAtom(a, wrap);
    });
    output.push(rendered.join(""));
    cluster = [];
  };
  for (let idx = 0; idx < segments.length; idx++) {
    const seg = segments[idx];
    if (seg.type === "atom") {
      cluster.push(seg.atom);
      continue;
    }
    const next = segments[idx + 1];
    const nextIsGroup = next !== void 0 && next.type === "group";
    flush(nextIsGroup);
    if (seg.type === "group") {
      output.push(seg.open + seg.inner + seg.close);
      prevNonAtomWasGroup = true;
    } else {
      output.push(seg.text);
      prevNonAtomWasGroup = false;
    }
  }
  flush(false);
  return output.join("").split(MARK_START).join("").split(MARK_END).join("").split(DISP_START).join("").split(DISP_END).join("");
}
function renderDisplaySource(displaySource, values, sources, displaySources, math, formatted) {
  const expanded = displaySource.replace(
    /<<rv:(expr|exprs|val|values|value):([^>]*?)>>/g,
    (match, kind, raw) => {
      const name = raw.trim();
      if (kind === "val" || kind === "values" || kind === "value") {
        const preset = formattedText(formatted?.[name], math);
        if (preset !== void 0) return `${MARK_START}${preset}${MARK_END}`;
        const v = values[name];
        if (v === void 0) return match;
        return `${MARK_START}${placeholderText(v, math)}${MARK_END}`;
      }
      if (name in displaySources) {
        return renderDisplaySource(
          displaySources[name],
          values,
          sources,
          displaySources,
          math,
          formatted
        );
      }
      const src = sources[name];
      if (src === void 0) return match;
      const pretty = typeof src === "string" ? prettySource(src) : placeholderText(src, math);
      return fillCore(pretty, values, sources, displaySources, true, math, formatted);
    }
  );
  return normalizeCluster(prettySource(expanded));
}
function valueText(name, values, math, formatted) {
  const preset = formattedText(formatted?.[name], math);
  if (preset !== void 0) return preset;
  const value = values[name];
  if (value === void 0) return void 0;
  return placeholderText(value, math);
}
function withDeclaredUnit(name, values, rendered, math) {
  const value = values[name];
  if (!isQuantityValue2(value)) return rendered;
  const unit2 = unitText(value.unit, value.prefix, math);
  if (unit2 === "") return rendered;
  return math ? `${rendered}\\,${unit2}` : `${rendered} ${unit2}`;
}
function resolveOne(kind, payload, values, sources, displaySources, math, formatted) {
  const parsed = parsePayload(payload);
  const name = parsed.name;
  if (kind === "val" || kind === "values" || kind === "value") {
    return valueText(name, values, math, formatted) ?? `<<rv:${kind}:${payload}>>`;
  }
  if (name in displaySources) {
    return renderDisplaySource(displaySources[name], values, sources, displaySources, math, formatted);
  }
  const src = sources[name];
  if (src === void 0) return `<<rv:expression:${payload}>>`;
  if (typeof src !== "string") return placeholderText(src, math);
  if (typeof values[name] === "string") return src;
  const env = /* @__PURE__ */ new Map();
  for (const arg of parsed.args) {
    const value = values[arg];
    if (typeof value !== "number") {
      throw new Error(
        `<<rv:expression:${payload}>>: "${arg}" is not a numeric variable`
      );
    }
    env.set(arg, value);
  }
  const numericValues = {};
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === "number" || typeof value === "string") numericValues[key] = value;
  }
  const expanded = expandExpressionSource(src, numericValues);
  return withDeclaredUnit(name, values, renderExpression(expanded, { values: env }), math);
}
function fillCore(text, values, sources, displaySources, inExprSource, inheritedMath, formatted) {
  let output = "";
  let lastEnd = 0;
  const re = /<<rv:(expression|val|values|value):([^>]*?)>>/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    output += text.slice(lastEnd, start);
    const math = inheritedMath || isInsideMath(text, start);
    output += resolveOne(m[1], m[2] ?? "", values, sources, displaySources, math, formatted);
    lastEnd = end;
  }
  output += text.slice(lastEnd);
  if (inExprSource) {
    output = normalizeCluster(output);
  }
  return output;
}
function fillPlaceholders(text, values, sources, displaySources, options) {
  if (options?.literal) return text;
  return fillCore(
    text,
    values,
    sources ?? {},
    displaySources ?? {},
    false,
    false,
    options?.formatted
  );
}
function parsePayload(payload) {
  const parts = payload.split(":").map((part) => {
    const trimmed = part.trim();
    if (trimmed.length >= 2 && (trimmed.startsWith('"') && trimmed.endsWith('"') || trimmed.startsWith("'") && trimmed.endsWith("'"))) {
      return trimmed.slice(1, -1).trim();
    }
    return trimmed;
  });
  return { name: parts[0] ?? "", args: parts.slice(1).filter(Boolean) };
}
function extractPlaceholders(text) {
  const refs = [];
  const re = /<<rv:(expression|val|values|value):([^>]*?)>>/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const payload = parsePayload(m[2] ?? "");
    refs.push({
      kind: m[1] === "expression" ? "expression" : "val",
      name: payload.name,
      args: payload.args
    });
  }
  return refs;
}

// src/parser/sections.ts
var SECTIONS = {
  DEFINITIONS: "definitions",
  QUESTIONS: "questions",
  ANSWERS: "answers",
  DISTRACTORS: "distractors",
  EXPLANATIONS: "explanations"
};
var IGNORE_WARNINGS_MARKER = "<!--ignore-warnings-->";
var DEBUG_CALLED_DEFINITIONS_MARKER = "<!--debug-called-definitions-->";
var LITERAL_SECTIONS = /* @__PURE__ */ new Set([
  SECTIONS.QUESTIONS,
  SECTIONS.ANSWERS,
  SECTIONS.DISTRACTORS,
  SECTIONS.EXPLANATIONS
]);
var HEADER_MARKERS = [
  { marker: IGNORE_WARNINGS_MARKER, kind: "ignoreWarnings" },
  { marker: DEBUG_CALLED_DEFINITIONS_MARKER, kind: "debugCalledDefinitions" }
];
function escapeRegExp2(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function splitHeaderMarkers(rawHeader) {
  let text = rawHeader;
  let ignoreWarnings = false;
  let debugCalledDefinitions = false;
  let matched = true;
  while (matched) {
    matched = false;
    for (const { marker, kind } of HEADER_MARKERS) {
      const suffix = new RegExp(`(?:^|\\s)${escapeRegExp2(marker)}\\s*$`);
      const m = suffix.exec(text);
      if (!m) continue;
      text = text.slice(0, m.index).trim();
      if (kind === "ignoreWarnings") ignoreWarnings = true;
      else debugCalledDefinitions = true;
      matched = true;
    }
  }
  return { name: text.trim().toLowerCase(), ignoreWarnings, debugCalledDefinitions };
}
var RV_DEF_FENCE = /```rv-def(?:initions)?[^\n]*\r?\n([\s\S]*?)\r?\n?```/g;
var RV_ANSWER_FENCE = /```rv-answers?[^\n]*\r?\n([\s\S]*?)\r?\n?```/g;
var RV_DISTRACT_FENCE = /```rv-distract(?:ors)?[^\n]*\r?\n([\s\S]*?)\r?\n?```/g;
var RV_DEPRECATED = /```(rv-var|rv-eq)[^\n]*\r?\n[\s\S]*?\r?\n?```/g;
function extractBlocks(content) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)?.[1];
  const deprecated = [];
  RV_DEPRECATED.lastIndex = 0;
  let dm;
  while ((dm = RV_DEPRECATED.exec(content)) !== null) {
    const name = dm[1];
    if (!deprecated.includes(name)) deprecated.push(name);
  }
  const body = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  const { sections, ignoredWarnings, literalSections } = extractSections(body);
  const defParts = [];
  const defContent = sections.get(SECTIONS.DEFINITIONS) ?? "";
  RV_DEF_FENCE.lastIndex = 0;
  let m;
  while ((m = RV_DEF_FENCE.exec(defContent)) !== null) {
    defParts.push(m[1].trim());
  }
  let answerFence;
  let answerFenceCount = 0;
  const answersContent = sections.get(SECTIONS.ANSWERS);
  if (answersContent !== void 0) {
    RV_ANSWER_FENCE.lastIndex = 0;
    const spans = [];
    let fm;
    while ((fm = RV_ANSWER_FENCE.exec(answersContent)) !== null) {
      spans.push({
        start: fm.index,
        end: fm.index + fm[0].length,
        body: fm[1].trim()
      });
    }
    if (spans.length > 0) {
      answerFenceCount = spans.length;
      answerFence = spans[0].body;
      let rebuilt = "";
      let cursor = 0;
      for (const span of spans) {
        rebuilt += answersContent.slice(cursor, span.start);
        cursor = span.end;
      }
      rebuilt += answersContent.slice(cursor);
      sections.set(SECTIONS.ANSWERS, rebuilt.trim());
    }
  }
  let distractFence;
  let distractFenceCount = 0;
  const distractContent = sections.get(SECTIONS.DISTRACTORS);
  if (distractContent !== void 0) {
    RV_DISTRACT_FENCE.lastIndex = 0;
    const spans = [];
    let dmatch;
    while ((dmatch = RV_DISTRACT_FENCE.exec(distractContent)) !== null) {
      spans.push({
        start: dmatch.index,
        end: dmatch.index + dmatch[0].length,
        body: dmatch[1].trim()
      });
    }
    if (spans.length > 0) {
      distractFenceCount = spans.length;
      distractFence = spans[0].body;
      let rebuilt = "";
      let cursor = 0;
      for (const span of spans) {
        rebuilt += distractContent.slice(cursor, span.start);
        cursor = span.end;
      }
      rebuilt += distractContent.slice(cursor);
      sections.set(SECTIONS.DISTRACTORS, rebuilt.trim());
    }
  }
  return {
    frontmatter,
    body,
    sections,
    ignoredWarnings,
    literalSections,
    blocks: {
      defBlock: defParts.join("\n"),
      deprecated,
      answerFence,
      answerFenceCount,
      distractFence,
      distractFenceCount
    }
  };
}
function extractSections(body) {
  const raw = /* @__PURE__ */ new Map();
  const ignoredWarnings = /* @__PURE__ */ new Set();
  const literalSections = /* @__PURE__ */ new Set();
  let current = "";
  let inFence = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^```/.test(line) || /^~~~/.test(line)) inFence = !inFence;
    const h = !inFence && /^##\s+(.+?)\s*$/.exec(line);
    if (h) {
      const parsed = splitHeaderMarkers((h[1] ?? "").trim());
      const name = parsed.name;
      if (parsed.ignoreWarnings) ignoredWarnings.add(name);
      if (parsed.debugCalledDefinitions && LITERAL_SECTIONS.has(name)) {
        literalSections.add(name);
      }
      current = name;
      raw.set(current, []);
    } else if (current) {
      raw.get(current)?.push(line);
    }
  }
  const out = /* @__PURE__ */ new Map();
  for (const [k, v] of raw) out.set(k, v.join("\n").trim());
  return { sections: out, ignoredWarnings, literalSections };
}
function sectionBlocks(section) {
  const blocks = [];
  const lines = section.split(/\r?\n/);
  let current = [];
  let fenceChar = "";
  let fenceLen = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    const fenceMatch = /^(`{3,}|~{3,})/.exec(trimmed);
    if (!fenceChar && fenceMatch) {
      fenceChar = fenceMatch[1][0];
      fenceLen = fenceMatch[1].length;
    } else if (fenceChar && fenceMatch && fenceMatch[1][0] === fenceChar && fenceMatch[1].length >= fenceLen && trimmed === fenceMatch[1]) {
      fenceChar = "";
      fenceLen = 0;
    }
    if (!fenceChar && trimmed === "---") {
      const block = current.join("\n").trim();
      if (block) blocks.push(block);
      current = [];
    } else {
      current.push(line);
    }
  }
  const last = current.join("\n").trim();
  if (last) blocks.push(last);
  return blocks;
}

// src/parser/answers/variants.ts
var VariantError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "VariantError";
  }
};
var VALUE_TOKEN = /<<rv:(?:value|val|values):([^>]*?)>>/g;
function parseVariant(raw) {
  const segments = [];
  const required = [];
  let literalText = "";
  let lastIndex = 0;
  VALUE_TOKEN.lastIndex = 0;
  let match;
  while ((match = VALUE_TOKEN.exec(raw)) !== null) {
    const name = (match[1] ?? "").trim();
    if (name === "") throw new VariantError("empty <<rv:value:\u2026>> name in an answer block");
    const before = raw.slice(lastIndex, match.index);
    if (before !== "") {
      segments.push({ kind: "literal", text: before });
      literalText += before;
    }
    const previous = segments[segments.length - 1];
    if (previous?.kind === "value") {
      throw new VariantError(
        `two value placeholders are adjacent in an answer block ("${previous.valueName}" and "${name}"); add literal text between them so the grader knows where each value starts`
      );
    }
    segments.push({ kind: "value", valueName: name });
    if (!required.includes(name)) required.push(name);
    lastIndex = match.index + match[0].length;
  }
  const tail = raw.slice(lastIndex);
  if (tail !== "") {
    segments.push({ kind: "literal", text: tail });
    literalText += tail;
  }
  return { raw, segments, required, literalText };
}

// src/parser/definitions/typed.ts
function splitTopLevel(text, separator) {
  const parts = [];
  let current = "";
  let quote = "";
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      current += ch;
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    else if (ch === ")" || ch === "]" || ch === "}") depth = Math.max(0, depth - 1);
    if (ch === separator && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  parts.push(current.trim());
  return parts;
}
function readQuoted(text) {
  const first = text[0];
  if (first !== '"' && first !== "'") return null;
  let value = "";
  for (let i = 1; i < text.length; i++) {
    const ch = text[i];
    if (ch === first) return { value, rest: text.slice(i + 1) };
    value += ch;
  }
  throw new Error("unterminated quoted string");
}
function parseUnitString(text) {
  try {
    return parseUnitExpr(text, "si");
  } catch (e) {
    if (!(e instanceof UnitError)) throw e;
    return parseUnitExpr(text, "abstract");
  }
}
var UNIT_ONE = {
  factors: [],
  dim: ZERO_DIM,
  scale: 1,
  namespace: "si"
};
function mergeFactors(a, b, divide) {
  const merged = /* @__PURE__ */ new Map();
  const add = (factor, sign) => {
    const key = `${factor.unit.symbol}|${factor.prefix?.symbol ?? ""}`;
    const existing = merged.get(key);
    if (existing) existing.exponent += factor.exponent * sign;
    else merged.set(key, { ...factor, exponent: factor.exponent * sign });
  };
  for (const factor of a.factors) add(factor, 1);
  for (const factor of b.factors) add(factor, divide ? -1 : 1);
  return [...merged.values()].filter((factor) => factor.exponent !== 0);
}
function combineDims(a, b, divide) {
  return addDim(a, scaleDim(b, divide ? -1 : 1));
}
function parseUnitAlgebra(text, lookup, _system = "si") {
  let i = 0;
  const source = text;
  const skip = () => {
    while (/\s/.test(source[i] ?? "")) i++;
  };
  const readIdent = () => {
    let name = "";
    while (/[A-Za-z0-9_]/.test(source[i] ?? "")) {
      name += source[i];
      i++;
    }
    return name;
  };
  const readBalanced = () => {
    const open = source[i];
    const close = open === "(" ? ")" : open === "[" ? "]" : "}";
    if (!open) throw new Error("expected a group");
    let depth = 0;
    const start = i;
    while (i < source.length) {
      const ch = source[i];
      i++;
      if (ch === open) depth++;
      else if (ch === close) {
        depth--;
        if (depth === 0) break;
      }
    }
    if (depth !== 0) throw new Error("unbalanced group in unit expression");
    return source.slice(start + 1, i - 1);
  };
  const parseFactor = () => {
    skip();
    const ch = source[i];
    if (ch === "(") {
      const inner = readBalanced();
      return parseUnitAlgebra(inner, lookup);
    }
    const quoted = readQuoted(source.slice(i));
    if (quoted !== null) {
      i += source.slice(i).length - quoted.rest.length;
      return { unit: parseUnitString(quoted.value) };
    }
    const name = readIdent();
    if (name === "") throw new Error(`unexpected "${ch ?? "end"}" in unit expression`);
    if (name === "unit" || name === "prefixUnit") {
      skip();
      if (source[i] !== "(") throw new Error(`${name} requires (...)`);
      const inner = readBalanced();
      const arg = inner.trim();
      const lit = readQuoted(arg);
      const textValue = lit !== null ? lit.value : arg;
      const ref2 = lit !== null ? void 0 : lookup(textValue);
      if (name === "unit") {
        if (lit !== null) return { unit: parseUnitString(textValue) };
        if (ref2?.type === "unit") return { unit: ref2.unit, prefix: ref2.prefix };
        if (ref2?.type === "string") return { unit: parseUnitString(ref2.text) };
        throw new Error(`unit(${textValue}): unknown unit`);
      }
      if (lit !== null) {
        if (textValue === "") return { unit: UNIT_ONE };
        const prefix2 = findPrefix(textValue);
        if (!prefix2) throw new Error(`prefixUnit(${textValue}): unknown prefix`);
        return { unit: UNIT_ONE, prefix: prefix2 };
      }
      if (ref2?.type === "prefix") return { unit: UNIT_ONE, prefix: ref2.prefix };
      if (ref2?.type === "string") {
        if (ref2.text === "") return { unit: UNIT_ONE };
        const prefix2 = findPrefix(ref2.text);
        if (!prefix2) throw new Error(`prefixUnit(${ref2.text}): unknown prefix`);
        return { unit: UNIT_ONE, prefix: prefix2 };
      }
      throw new Error(`prefixUnit(${textValue}): unknown prefix`);
    }
    const ref = lookup(name);
    if (ref?.type === "unit") return { unit: ref.unit, prefix: ref.prefix };
    if (ref?.type === "prefix") return { unit: UNIT_ONE, prefix: ref.prefix };
    if (ref?.type === "string") return { unit: parseUnitString(ref.text) };
    throw new Error(`unknown unit "${name}"`);
  };
  const parsePowered = () => {
    let value = parseFactor();
    skip();
    if (source[i] === "^") {
      i++;
      skip();
      let sign = 1;
      if (source[i] === "-") {
        sign = -1;
        i++;
      }
      let digits = "";
      while (/[0-9]/.test(source[i] ?? "")) {
        digits += source[i];
        i++;
      }
      if (digits === "") throw new Error("missing unit exponent");
      const exponent = Number(digits) * sign;
      value = {
        unit: {
          factors: value.unit.factors.map((f) => ({
            ...f,
            exponent: f.exponent * exponent
          })),
          dim: scaleDim(value.unit.dim, exponent),
          scale: Math.pow(value.unit.scale, exponent),
          namespace: value.unit.namespace
        },
        prefix: value.prefix
      };
    }
    return value;
  };
  const parseTerm = () => {
    let left = parsePowered();
    let inDenominator = false;
    for (; ; ) {
      skip();
      const op = source[i];
      if (op !== "*" && op !== "/" && !(op !== void 0 && /[('"\w]/.test(op))) break;
      let divide = false;
      if (op === "*" || op === "/") {
        divide = op === "/";
        i++;
      }
      if (inDenominator) {
        throw new Error(
          "ambiguous unit expression: group the denominator before multiplying, e.g. kg/(m*s)"
        );
      }
      if (divide) inDenominator = true;
      const right = parsePowered();
      if (left.unit.namespace !== right.unit.namespace) {
        throw new Error("cannot mix SI and abstract units in one expression");
      }
      if (left.prefix && right.prefix) {
        throw new Error("stacked prefixes are not allowed");
      }
      const prefix2 = left.prefix ?? right.prefix;
      left = {
        unit: {
          factors: mergeFactors(left.unit, right.unit, divide),
          dim: combineDims(left.unit.dim, right.unit.dim, divide),
          scale: divide ? left.unit.scale / right.unit.scale : left.unit.scale * right.unit.scale,
          namespace: left.unit.namespace
        },
        prefix: prefix2
      };
    }
    return left;
  };
  const result = parseTerm();
  skip();
  if (i < source.length) {
    throw new Error(`unexpected "${source[i]}" in unit expression`);
  }
  return result;
}

// src/parser/answers/answerSpec.ts
var AnswerSpecError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "AnswerSpecError";
  }
};
var BINDING_KEYS = /* @__PURE__ */ new Set([
  "unit-label",
  "prefix-policy",
  "allowed-prefixes",
  "unit-mode",
  "accept-units",
  "display",
  "min-sigfigs",
  "max-sigfigs",
  "notation",
  "unit-optional",
  "rv-currency",
  "rv-comma"
]);
function fail(message) {
  throw new AnswerSpecError(message);
}
function asUnitMode(raw) {
  const value = raw.trim().toLowerCase();
  if (value === "declared" || value === "atomic" || value === "expanded" || value === "list" || value === "dimension" || value === "family") {
    return value;
  }
  return fail(`unit-mode = ${raw}: expected declared, atomic, expanded, list, dimension, or family`);
}
function asDisplay(raw) {
  const value = raw.trim().toLowerCase();
  if (value === "declared" || value === "atomic" || value === "expanded") return value;
  return fail(`display = ${raw}: expected declared, atomic, or expanded`);
}
function asPrefixPolicy(raw) {
  const value = raw.trim().toLowerCase();
  if (value === "any" || value === "exact") return value;
  return fail(`prefix-policy = ${raw}: expected "any" or "exact"`);
}
function asNotation(raw) {
  const value = raw.trim().toLowerCase();
  if (value === "auto" || value === "decimal" || value === "scientific") return value;
  return fail(`notation = ${raw}: expected auto, decimal, or scientific`);
}
function asTypedMode(raw) {
  const value = raw.trim().toLowerCase();
  if (value === "values" || value === "prose" || value === "either") return value;
  return fail(`typed-mode = ${raw}: expected values, prose, or either`);
}
function asBoolean(raw, key) {
  const value = raw.trim().toLowerCase();
  if (value === "true") return true;
  if (value === "false") return false;
  return fail(`${key} = ${raw}: expected true or false`);
}
function asNumber(raw, key) {
  const value = Number(raw.trim());
  if (!Number.isFinite(value)) return fail(`${key} = ${raw}: not a finite number`);
  return value;
}
function readIntBound(keys, key, minimum, maximum) {
  const value = keys.get(key);
  if (value === void 0) return void 0;
  const n = asNumber(value, key);
  if (!Number.isInteger(n) || n < minimum || n > maximum) {
    fail(`${key} = ${value}: expected an integer between ${minimum} and ${maximum}`);
  }
  return n;
}
function stripOptionalQuotes(raw) {
  const value = raw.trim();
  if (value.length >= 2 && (value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}
function findDef(context, name, where) {
  const def = context.vars.find((d) => d.name === name);
  if (!def) return fail(`${where}: "${name}" is not defined in rv-def`);
  return def;
}
function buildSlot(valueName, keys, context, warnings) {
  const def = findDef(context, valueName, "rv-answer");
  if (def.valueType !== "quantity") {
    warnings.push({
      section: "answers",
      message: `rv-answer: "${valueName}" is not a quantity definition; the rv-answer constraint is ignored. Declare it with value ; prefix ; unit first.`
    });
    return null;
  }
  const unitMode = keys.has("unit-mode") ? asUnitMode(keys.get("unit-mode")) : "expanded";
  const declaredUnit = def.quantity?.unit;
  const defCurrency = declaredUnit !== void 0 ? currencyCodeOfUnit(declaredUnit) : void 0;
  let currency;
  if (keys.has("rv-currency")) {
    const rawCode = stripOptionalQuotes(keys.get("rv-currency"));
    const code = toCurrencyCode(rawCode);
    if (code === void 0) {
      fail(
        `rv-answer: ${valueName}: rv-currency = ${rawCode}: expected one of ${CURRENCY_CODES.join(", ")}`
      );
    }
    if (defCurrency !== void 0 && defCurrency !== code) {
      fail(
        `rv-answer: ${valueName}: rv-currency = ${code} conflicts with the definition's ${defCurrency} unit`
      );
    }
    currency = code;
  }
  const groupThousands = keys.has("rv-comma") ? asBoolean(keys.get("rv-comma"), "rv-comma") : false;
  let unit2 = declaredUnit ?? DIMENSIONLESS_UNIT;
  let unitSystem = declaredUnit?.namespace ?? "si";
  if (currency !== void 0 && defCurrency === void 0) {
    if (unit2.factors.length === 0) {
      unit2 = {
        factors: [{ unit: currencyUnit(currency), exponent: 1 }],
        dim: ZERO_DIM,
        scale: 1,
        namespace: "abstract"
      };
      unitSystem = "abstract";
    } else {
      fail(
        `rv-answer: ${valueName}: rv-currency = ${currency} cannot be combined with a declared non-currency unit`
      );
    }
  }
  const acceptUnits = keys.has("accept-units") ? keys.get("accept-units").split(",").map((part) => part.trim()).filter((part) => part !== "").map((part) => parseUnitString(part)) : void 0;
  let allowedPrefixes = "auto";
  if (keys.has("allowed-prefixes")) {
    const text = keys.get("allowed-prefixes").trim();
    const lower = text.toLowerCase();
    if (lower === "auto" || lower === "none") {
      allowedPrefixes = lower;
    } else {
      allowedPrefixes = text.split(",").map((part) => part.trim()).filter((part) => part !== "").map((part) => {
        const found = findPrefix(part);
        if (!found) return fail(`allowed-prefixes: "${part}" is not a known prefix`);
        return found;
      });
    }
  }
  const min = readIntBound(keys, "min-sigfigs", 1, 15) ?? 3;
  const max = readIntBound(keys, "max-sigfigs", 1, 15);
  if (max !== void 0 && max < min) {
    fail(`rv-answer: ${valueName}: max-sigfigs (${max}) must not be less than min-sigfigs (${min})`);
  }
  const precision = {
    kind: "sigfigs",
    min,
    max: max ?? 15
  };
  const notation = keys.has("notation") ? asNotation(keys.get("notation")) : "auto";
  const display = keys.has("display") ? asDisplay(keys.get("display")) : "atomic";
  const prefixPolicy = keys.has("prefix-policy") ? asPrefixPolicy(keys.get("prefix-policy")) : "any";
  const unitOptional = keys.has("unit-optional") ? asBoolean(keys.get("unit-optional"), "unit-optional") : false;
  if (unitMode === "list" && (!acceptUnits || acceptUnits.length === 0)) {
    fail(`rv-answer: ${valueName}: unit-mode = list requires accept-units`);
  }
  if (declaredUnit && acceptUnits) {
    for (const accepted of acceptUnits) {
      if (!dimEquals(accepted.dim, declaredUnit.dim)) {
        warnings.push({
          section: "answers",
          message: `rv-answer: ${valueName}: accept-units entry "${plainUnitText(accepted)}" has a different dimension from the declared unit and will be inactive`
        });
      }
    }
  }
  if (prefixPolicy === "exact" && (unitMode === "dimension" || unitMode === "expanded")) {
    fail(
      `rv-answer: ${valueName}: prefix-policy = exact requires unit-mode = atomic or list of atomic forms`
    );
  }
  if (unitMode === "dimension" || unitMode === "family") {
    warnings.push({
      section: "answers",
      message: `rv-answer: ${valueName}: unit-mode = ${unitMode} accepts a broad unit family`
    });
  }
  if (keys.has("unit-label") && allowedPrefixes === "auto") {
    warnings.push({
      section: "answers",
      message: `rv-answer: ${valueName}: unit-label suppresses automatic prefix selection`
    });
  }
  return {
    id: valueName,
    valueName,
    type: "number",
    unitSystem,
    unit: unit2,
    unitLabel: keys.has("unit-label") ? stripOptionalQuotes(keys.get("unit-label")) : void 0,
    unitMode,
    acceptUnits,
    display,
    prefixPolicy,
    allowedPrefixes,
    precision,
    notation,
    unitOptional,
    currency,
    groupThousands,
    tol: 0,
    relTol: 0
  };
}
function parseAnswerSpec(rawText, context) {
  const globals = /* @__PURE__ */ new Map();
  const bindings = [];
  let current = null;
  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "") continue;
    if (/^rvdef\s*\(/.test(line)) {
      fail(
        'rv-answer: rvdef(name) has been removed \u2014 use a variable header instead, e.g. "ans:"'
      );
    }
    const header = /^([A-Za-z][A-Za-z0-9_]*):\s*$/.exec(line);
    if (header) {
      const name = header[1] ?? "";
      findDef(context, name, "rv-answer header");
      if (bindings.some((binding) => binding.name === name)) {
        fail(`rv-answer: duplicate variable header "${name}:"`);
      }
      current = /* @__PURE__ */ new Map();
      bindings.push({ name, keys: current });
      continue;
    }
    const kv = /^([a-z][a-z-]*)\s*[=:]\s*(.+)$/.exec(line);
    if (!kv) {
      fail(`rv-answer: cannot read "${line}" (use name:, key = value, or a global key)`);
    }
    const key = kv[1] ?? "";
    const value = (kv[2] ?? "").trim();
    if (key === "typed-mode" || key === "sep") {
      if (current !== null) {
        fail(`rv-answer: ${key} is global and must appear before the first variable header`);
      }
      if (globals.has(key)) fail(`rv-answer: duplicate global key "${key}"`);
      globals.set(key, value);
      continue;
    }
    if (!BINDING_KEYS.has(key)) return fail(`rv-answer: unknown key "${key}"`);
    if (current === null) {
      fail(`rv-answer: "${key}" must appear under a variable header (name:)`);
    }
    if (current.has(key)) {
      fail(`rv-answer: duplicate key "${key}" for "${bindings[bindings.length - 1].name}"`);
    }
    current.set(key, value);
  }
  const typedMode = globals.has("typed-mode") ? asTypedMode(globals.get("typed-mode")) : "either";
  const sep = globals.has("sep") ? stripOptionalQuotes(globals.get("sep")) : ",";
  if (sep === "") fail("rv-answer: sep must not be empty");
  const warnings = [];
  const slots = [];
  for (const binding of bindings) {
    const slot = buildSlot(binding.name, binding.keys, context, warnings);
    if (slot !== null) slots.push(slot);
  }
  const prose = slots.length > 1;
  const answersLiteral = context.literalSections?.has(SECTIONS.ANSWERS) === true;
  let variants = [];
  if (answersLiteral) {
    variants = context.blocks.filter((raw) => raw.trim() !== "").map((raw) => ({
      raw,
      segments: [{ kind: "literal", text: raw }],
      required: [],
      literalText: raw
    }));
  } else {
    try {
      variants = context.blocks.map((block) => parseVariant(block)).filter((variant) => variant.raw.trim() !== "");
    } catch (e) {
      if (e instanceof VariantError) return fail(`rv-answer: ${e.message}`);
      throw e;
    }
  }
  if (variants.length === 0) fail("rv-answer: requires at least one ## ANSWERS block");
  if (typedMode === "prose" && !answersLiteral) {
    const weak = variants.findIndex((variant) => variant.literalText.trim() === "");
    if (weak >= 0) {
      fail(
        `rv-answer: typed-mode = prose requires literal anchors, but ## ANSWERS block ${weak + 1} contains only values`
      );
    }
  }
  return {
    spec: {
      kind: prose ? "prose" : "scalar",
      slots,
      variants,
      typedMode,
      sep,
      distractorStrategy: "variable",
      raw: rawText
    },
    warnings
  };
}

// src/parser/answers/index.ts
function firstVal(block) {
  return extractPlaceholders(block).find((r) => r.kind === "val");
}
function hasVal(block) {
  return firstVal(block) !== void 0;
}
function distinctValNames(block) {
  return [
    ...new Set(
      extractPlaceholders(block).filter((ref) => ref.kind === "val").map((ref) => ref.name)
    )
  ].sort();
}
function sameNames(a, b) {
  return a.length === b.length && a.every((name, index) => name === b[index]);
}
function answerBlockKind(block, stringNames) {
  const val = firstVal(block);
  if (!val) return "text";
  return stringNames.has(val.name) ? "string" : "numeric";
}
function hasValOrNumber(block) {
  if (hasVal(block)) return true;
  return /\b\d+(\.\d+)?\b/.test(block);
}
function hasExpression(block) {
  return extractPlaceholders(block).some((r) => r.kind === "expression");
}
function defaultSlot(def) {
  const unit2 = def.quantity?.unit ?? DIMENSIONLESS_UNIT;
  return {
    id: def.name,
    valueName: def.name,
    type: "number",
    unitSystem: unit2.namespace,
    unit: unit2,
    unitMode: "expanded",
    display: "atomic",
    prefixPolicy: "any",
    allowedPrefixes: "auto",
    precision: { kind: "sigfigs", min: 3, max: 15 },
    notation: "auto",
    unitOptional: false,
    currency: void 0,
    groupThousands: false,
    tol: 0,
    relTol: 0
  };
}
function requireAnswerSection(answerSection, answerFenceCount, answerFence) {
  const rawAnswerBlocks = sectionBlocks(answerSection);
  if (answerFenceCount > 1) {
    throw new Error("rv-answer: only one rv-answer fence is allowed per note");
  }
  if (rawAnswerBlocks.length === 0 && answerFence === void 0) {
    throw new Error('missing "## ANSWERS"');
  }
  return rawAnswerBlocks;
}
function parseAnswerSection(input) {
  const warnings = [];
  const allAnswerBlocks = input.rawAnswerBlocks ?? requireAnswerSection(input.answerSection, input.answerFenceCount, input.answerFence);
  const rawDistractorBlocks = sectionBlocks(input.distractorSection);
  const answersLiteral = input.literalSections.has(SECTIONS.ANSWERS);
  let answerBlocks = allAnswerBlocks;
  if (!answersLiteral) {
    const analysed = allAnswerBlocks.map((block) => ({
      block,
      names: distinctValNames(block)
    }));
    const maxCount = analysed.reduce((max, item) => Math.max(max, item.names.length), 0);
    analysed.forEach((item, index) => {
      if (item.names.length < maxCount) {
        warnings.push({
          section: "answers",
          message: `## ANSWERS block ${index + 1} dropped \u2014 it has ${item.names.length} placeholder${item.names.length === 1 ? "" : "s"} but the highest count is ${maxCount}`
        });
      }
    });
    const winners = analysed.filter((item) => item.names.length === maxCount);
    const reference = winners[0]?.names ?? [];
    const mismatch = winners.find((item) => !sameNames(item.names, reference));
    if (mismatch !== void 0) {
      throw new Error(
        "## ANSWERS variants do not use the same placeholder set \u2014 same-count blocks must reference exactly the same names in any order"
      );
    }
    answerBlocks = winners.map((item) => item.block);
  }
  let parsedAnswer;
  if (input.answerFence !== void 0) {
    parsedAnswer = parseAnswerSpec(input.answerFence, {
      vars: input.vars,
      stringNames: input.stringNames,
      blocks: answerBlocks,
      distractorBlocks: rawDistractorBlocks,
      literalSections: input.literalSections
    });
    warnings.push(...parsedAnswer.warnings);
  }
  const boundNames = [
    ...new Set(
      answerBlocks.flatMap(
        (block) => extractPlaceholders(block).filter((ref) => ref.kind === "val").map((ref) => ref.name)
      )
    )
  ];
  if (input.answerFence !== void 0) {
    const declared = [
      ...input.answerFence.matchAll(/^([A-Za-z][A-Za-z0-9_]*):\s*$/gm)
    ].map((match) => match[1]);
    for (const name of declared) {
      if (!boundNames.includes(name)) {
        warnings.push({
          section: "answers",
          message: `rv-answer: "${name}:" has no matching <<rv:value:${name}>> placeholder in the accepted answer variants \u2014 the constraint is unused`
        });
      }
    }
  }
  const quantityDefs = new Map(
    input.vars.filter((def) => def.valueType === "quantity").map((def) => [def.name, def])
  );
  const slots = [...parsedAnswer?.spec.slots ?? []];
  for (const name of boundNames) {
    if (slots.some((slot) => slot.valueName === name)) continue;
    const def = quantityDefs.get(name);
    if (def) slots.push(defaultSlot(def));
  }
  const quantityMode = slots.length > 0;
  const answerMode = quantityMode ? "numeric" : !answersLiteral && answerBlocks.some((block) => answerBlockKind(block, input.stringNames) === "numeric") ? "numeric" : "text";
  let numericAnswerBlocks = answerBlocks;
  if (answerMode === "numeric" && !quantityMode) {
    const kept = [];
    answerBlocks.forEach((block, i) => {
      if (answerBlockKind(block, input.stringNames) === "text" && !hasExpression(block)) {
        warnings.push({
          section: "answers",
          message: `## ANSWERS block ${i + 1} dropped \u2014 no <<rv:val:>> but other blocks have one`
        });
      } else {
        kept.push(block);
      }
    });
    if (kept.length === 0) {
      throw new Error("all ## ANSWERS blocks were dropped \u2014 none contains <<rv:val:>>");
    }
    answerBlocks = kept;
    numericAnswerBlocks = kept;
  } else if (!quantityMode) {
    numericAnswerBlocks = answerBlocks.filter(
      (block) => answerBlockKind(block, input.stringNames) === "numeric"
    );
  }
  let distractorBlocks = rawDistractorBlocks;
  if (answerMode === "numeric" && !quantityMode && !input.literalSections.has(SECTIONS.DISTRACTORS)) {
    const kept = [];
    rawDistractorBlocks.forEach((block, i) => {
      if (!hasValOrNumber(block) && !hasExpression(block)) {
        warnings.push({
          section: "distractors",
          message: `## DISTRACTORS block ${i + 1} dropped \u2014 numeric answer mode requires <<rv:val:>>, a literal number, or a numeric <<rv:expression:>>`
        });
      } else {
        kept.push(block);
      }
    });
    distractorBlocks = kept;
  }
  let answerSpec;
  if (quantityMode) {
    const variants = answersLiteral ? answerBlocks.map((raw) => ({
      raw,
      segments: [{ kind: "literal", text: raw }],
      required: [],
      literalText: raw
    })) : answerBlocks.map((block) => parseVariant(block));
    answerSpec = {
      kind: slots.length > 1 ? "prose" : "scalar",
      slots,
      variants,
      typedMode: parsedAnswer?.spec.typedMode ?? "either",
      sep: parsedAnswer?.spec.sep ?? ",",
      distractorStrategy: "variable",
      raw: parsedAnswer?.spec.raw ?? ""
    };
  }
  if (!answersLiteral && !quantityMode) {
    answerBlocks.forEach((block, i) => {
      const vals = extractPlaceholders(block).filter((r) => r.kind === "val");
      if (vals.length >= 2) {
        warnings.push({
          section: "answers",
          message: `## ANSWERS block ${i + 1}: ${vals.length} <<rv:val:>> occurrences \u2014 only the first is used for grading`
        });
      }
    });
  }
  const answerValNames = quantityMode ? slots.map((slot) => slot.valueName) : answerMode === "numeric" ? numericAnswerBlocks.map((block) => firstVal(block)?.name).filter((name) => name !== void 0) : [];
  return {
    answerMode,
    ...answerSpec !== void 0 ? {
      answerFormat: answerSpec.kind === "prose" ? "prose" : "quantity",
      answerSpec
    } : {},
    answerBlocks,
    numericAnswerBlocks,
    distractorBlocks,
    answerName: answerValNames[0] ?? "",
    answerValNames,
    rawAnswerBlocks: allAnswerBlocks,
    rawDistractorBlocks,
    warnings
  };
}

// src/parser/definitions/variables.ts
var DISP_START2 = "";
var DISP_END2 = "";
var DefinitionExpressionError = class extends Error {
  constructor(where, line, defName, rhs, diagnostic) {
    super(
      `${where}: line ${line}: ${defName} = ${rhs} \u2014 ${diagnostic.message}`
    );
    this.where = where;
    this.line = line;
    this.defName = defName;
    this.rhs = rhs;
    this.diagnostic = diagnostic;
    this.name = "DefinitionExpressionError";
  }
};
function checkExpression(substituted, original, where, line, defName, env, stringNames) {
  const analysis = analyzeExpression(substituted, {
    mode: "latex",
    knownSymbols: new Set(Object.keys(env)),
    knownFunctions: MATH_FUNCTIONS
  });
  if (analysis.status === "valid") return;
  const diagnostic = firstDiagnostic(analysis);
  if (diagnostic === void 0) {
    throw new DefinitionExpressionError(where, line, defName, original, {
      status: "parse-error",
      code: "E_PARSE",
      message: "invalid expression",
      path: []
    });
  }
  const symbol = diagnostic.symbol;
  if (diagnostic.code === "E_UNKNOWN_SYMBOL" && symbol !== void 0 && stringNames.has(symbol)) {
    throw new Error(
      `${where}: line ${line}: ${defName} = ${original} \u2014 cannot use string variable "${symbol}" in a math expression`
    );
  }
  throw new DefinitionExpressionError(where, line, defName, original, diagnostic);
}
function evalIn(expr, env, stringNames, label) {
  try {
    return evaluate(expr, env);
  } catch (e) {
    const msg = e.message;
    const missing = /Unknown variable "(.+)"/.exec(msg)?.[1];
    throw new Error(
      `${label}: ${missing && stringNames.has(missing) ? `cannot use string variable "${missing}"` : msg}`
    );
  }
}
function splitArgs(src) {
  const out = [];
  let depth = 0;
  let quote = "";
  let cur = "";
  for (let i = 0; i < src.length; i++) {
    const ch = src.charAt(i);
    if (quote) {
      cur += ch;
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    else if (ch === ")" || ch === "]" || ch === "}") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim() !== "") out.push(cur.trim());
  return out.filter((s) => s !== "");
}
function parsePickArgs(src, where, name) {
  const parts = splitArgs(src);
  const out = [];
  for (const part of parts) {
    const quoted = readQuoted(part);
    if (quoted !== null && quoted.rest.trim() === "") {
      out.push({ kind: "str", value: quoted.value, source: quoted.value });
      continue;
    }
    const text = /^\\text\{([\s\S]*)\}$/.exec(part);
    if (text) {
      out.push({
        kind: "str",
        value: text[1] ?? "",
        source: `\\text{${text[1] ?? ""}}`
      });
      continue;
    }
    if (part !== "" && Number.isFinite(Number(part))) {
      out.push({ kind: "num", value: Number(part) });
      continue;
    }
    out.push({ kind: "expr", value: part });
  }
  if (out.length === 0) throw new Error(`${where}: pick() for ${name} is empty`);
  return out;
}
function substituteForEval(src, env, stringNames, label) {
  return src.replace(/<<rv:(expr|exprs|val|values|value):([^>]*?)>>/g, (_whole, kind, raw) => {
    const name = raw.trim();
    if (stringNames.has(name)) {
      throw new Error(`${label}: cannot substitute <<rv:${kind}:${name}>> \u2014 "${name}" is a string variable`);
    }
    const v = env[name];
    if (v === void 0) {
      throw new Error(`${label}: cannot substitute <<rv:${kind}:${name}>> \u2014 "${name}" is not defined`);
    }
    return `(${v})`;
  });
}
function linkName(member) {
  return member.startsWith("-") ? member.slice(1).trim() : member;
}
function isFlipped(member) {
  return member.startsWith("-");
}
function effectiveCount(d) {
  if (d.kind === "pick" || d.kind === "stringPick" || d.kind === "exprPick" || d.kind === "unit" || d.kind === "prefix" || d.kind === "quantityPick") {
    return d.values?.length ?? 0;
  }
  if (d.kind === "rand") {
    const fullLength = Math.floor(Math.abs(d.last - d.first) / d.step + 1e-9) + 1;
    return d.max_index !== void 0 ? Math.min(d.max_index, fullLength) : fullLength;
  }
  return 0;
}
function buildDisplaySource(source, env, displayNames) {
  let out = "";
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "\\") {
      const varMatch = /^\\(?:var|variable)\{([^}]+)\}/.exec(source.slice(i));
      if (varMatch) {
        const varName = varMatch[1].trim();
        if (displayNames.has(varName)) {
          out += `${DISP_START2}${varName}${DISP_END2}`;
        } else if (varName in env) {
          out += `<<rv:val:${varName}>>`;
        } else {
          out += varMatch[0];
        }
        i += varMatch[0].length;
        continue;
      }
      const cmdMatch = /^\\[A-Za-z]+/.exec(source.slice(i));
      if (cmdMatch) {
        out += cmdMatch[0];
        i += cmdMatch[0].length;
        continue;
      }
      out += ch;
      i++;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      if (displayNames.has(ch)) {
        out += `${DISP_START2}${ch}${DISP_END2}`;
      } else if (ch in env) {
        out += `<<rv:val:${ch}>>`;
      } else {
        out += ch;
      }
      i++;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}
function findFirstDisplayRef(source, displayNames) {
  const varRe = /\\(?:var|variable)\{([^}]+)\}/g;
  let m;
  while ((m = varRe.exec(source)) !== null) {
    const n = m[1].trim();
    if (displayNames.has(n)) return n;
  }
  for (const ch of source) {
    if (/[A-Za-z]/.test(ch) && displayNames.has(ch)) return ch;
  }
  return null;
}
function extractDependencies(source, known) {
  const names = /* @__PURE__ */ new Set();
  const scrubbed = source.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, " ");
  const varRe = /\\(?:var|variable)\{([^}]+)\}/g;
  let m;
  while ((m = varRe.exec(scrubbed)) !== null) {
    if (known.has(m[1].trim())) names.add(m[1].trim());
  }
  const identRe = /[A-Za-z][A-Za-z0-9_]*/g;
  while ((m = identRe.exec(scrubbed)) !== null) {
    if (known.has(m[0])) names.add(m[0]);
  }
  return [...names];
}
function parseRand(rhs, where) {
  const r = /^(?:rand|random)\(\s*([^,]+),\s*([^,]+),\s*([^,)\s]+)\s*(?:,\s*([^,)\s]+)\s*)?\)$/.exec(rhs);
  if (!r) return null;
  const first = Number(r[1]);
  const last = Number(r[2]);
  const step = Number(r[3]);
  if (![first, last, step].every(Number.isFinite)) {
    throw new Error(`${where}: rand(): all parameters must be numbers`);
  }
  if (step <= 0) throw new Error(`${where}: rand(): step must be > 0`);
  let max_index;
  if (r[4] !== void 0) {
    const n = Number(r[4]);
    if (!Number.isFinite(n) || !Number.isInteger(n) || n < 1) {
      throw new Error(`${where}: rand(): max_index must be a positive integer`);
    }
    max_index = n;
  }
  return { first, last, step, max_index };
}
function matchConstructor(text) {
  const m = /^(unit|prefixUnit)\s*\(/.exec(text);
  if (!m) return null;
  const open = m[0].length - 1;
  let depth = 0;
  let quote = "";
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      if (depth === 0) {
        if (i !== text.length - 1) return null;
        return {
          name: m[1],
          arg: text.slice(open + 1, i).trim()
        };
      }
    }
  }
  return null;
}
function parseQuantityLiteral(text, lookup, where) {
  const parts = splitTopLevel(text, ";");
  if (parts.length < 2 || parts.length > 3) return null;
  if (parts.length === 3 && parts[2] === "") {
  }
  const valueText3 = parts[0];
  const prefixText = parts.length === 3 ? parts[1] : "";
  const unitText2 = parts.length === 3 ? parts[2] : parts[1];
  const value = Number(valueText3);
  if (!Number.isFinite(value)) return null;
  let prefix2;
  if (prefixText !== "") {
    const lit = readQuoted(prefixText);
    if (lit === null) return null;
    if (lit.value !== "") {
      prefix2 = findPrefix(lit.value);
      if (!prefix2) throw new Error(`${where}: "${lit.value}" is not a known prefix`);
    }
  }
  let unit2;
  const unitLit = readQuoted(unitText2);
  if (unitLit !== null && unitLit.rest.trim() === "") {
    unit2 = unitLit.value === "" ? parseUnitString("u") : parseUnitString(unitLit.value);
  } else if (unitText2 === "") {
    unit2 = parseUnitString("u");
  } else {
    const algebra = parseUnitAlgebra(unitText2, lookup);
    unit2 = algebra.unit;
    if (algebra.prefix) {
      if (prefix2) throw new Error(`${where}: stacked prefixes are not allowed`);
      prefix2 = algebra.prefix;
    }
  }
  const canonical = value * prefixScale(prefix2) * unit2.scale + (unit2.offset ?? 0);
  return { canonical, unit: unit2, prefix: prefix2 };
}
function parseVars(block, where, env, stringNames) {
  const out = [];
  const links = [];
  const warnings = [];
  const displayNames = /* @__PURE__ */ new Set();
  const byName = /* @__PURE__ */ new Map();
  const pushOrReplace = (def) => {
    const idx = out.findIndex((d) => d.name === def.name);
    if (idx >= 0) out[idx] = def;
    else out.push(def);
    byName.set(def.name, def);
  };
  const lookup = (name) => {
    const def = byName.get(name);
    if (!def) return void 0;
    if (def.valueType === "unit") {
      const first = def.values?.[0];
      if (first && typeof first === "object" && "unit" in first && "factors" in first.unit) {
        return { type: "unit", unit: first.unit, prefix: first.prefix };
      }
      if (first && typeof first === "object" && "factors" in first) {
        return { type: "unit", unit: first };
      }
    }
    if (def.valueType === "prefix") {
      const first = def.values?.[0];
      if (typeof first === "string") {
        const prefix2 = first === "" ? void 0 : findPrefix(first);
        return { type: "prefix", prefix: prefix2 };
      }
    }
    if (def.valueType === "string") {
      const first = def.values?.[0];
      if (typeof first === "string") return { type: "string", text: first };
    }
    return void 0;
  };
  const rawLines = (block ?? "").split(/\r?\n/);
  for (let lineIndex = 0; lineIndex < rawLines.length; lineIndex++) {
    const line = rawLines[lineIndex].trim();
    if (!line) continue;
    const lineNo = lineIndex + 1;
    const lm = /^link\s*\(([^)]*)\)/.exec(line);
    if (lm) {
      const names = splitArgs(lm[1] ?? "");
      if (names.length < 2) throw new Error(`${where}: link(): needs at least two names`);
      for (const member of names) {
        if (isFlipped(member) && linkName(member) === "") {
          throw new Error(`${where}: link(): missing name after "-" in "${line}"`);
        }
      }
      if (isFlipped(names[0] ?? "")) {
        throw new Error(
          `${where}: link(): the first member cannot be flipped ("${linkName(names[0])}") \u2014 it sets the shared draw index`
        );
      }
      links.push(names);
      continue;
    }
    const m = /^([A-Za-z][A-Za-z0-9_]*)\s*=\s*(.+)$/.exec(line);
    if (!m) throw new Error(`${where}: cannot read "${line}" (use e.g. x = rand(3, 5, 1) or f = x^{3})`);
    const name = m[1] ?? "";
    const rhs = (m[2] ?? "").trim();
    const isDuplicate = name in env || stringNames.has(name) || displayNames.has(name) || byName.has(name);
    if (isDuplicate) {
      warnings.push({
        section: "definitions",
        message: `${where}: variable "${name}" is defined twice \u2014 last definition wins`
      });
      delete env[name];
      stringNames.delete(name);
      displayNames.delete(name);
    }
    if (/^(display|disp)\s*\(/.test(rhs)) {
      throw new Error(
        `${where}: display() has been removed \u2014 use <<rv:expression:NAME>> to show an expression source`
      );
    }
    const displayMatch = /^(display|disp)\(([^)]*)\)$/.exec(rhs);
    if (displayMatch) {
      const inner = displayMatch[2].trim();
      const source = inner === "" ? name : inner;
      displayNames.add(name);
      pushOrReplace({
        name,
        kind: "display",
        expr: source,
        displaySource: source,
        first: 0,
        last: 0,
        step: 1,
        fixed: false,
        valueType: "number",
        dependencies: extractDependencies(source, /* @__PURE__ */ new Set([...Object.keys(env), ...byName.keys()]))
      });
      continue;
    }
    const parts = splitTopLevel(rhs, ";");
    if (parts.length > 3) {
      throw new Error(`${where}: ${name} has too many semicolons \u2014 use value, value; unit, or value; prefix; unit`);
    }
    if (parts.length >= 2) {
      const valueText3 = parts[0];
      const prefixText = parts.length === 3 ? parts[1] : "";
      const unitText2 = parts.length === 3 ? parts[2] : parts[1];
      if (valueText3 === "") throw new Error(`${where}: ${name} is missing a value`);
      if (valueText3.includes(";")) throw new Error(`${where}: ${name} has too many semicolons`);
      const known = /* @__PURE__ */ new Set([...Object.keys(env), ...byName.keys()]);
      const dependencies = extractDependencies(valueText3, known);
      let prefix2;
      let prefixRef;
      if (prefixText !== "") {
        const lit = readQuoted(prefixText);
        if (lit !== null && lit.rest.trim() === "") {
          if (lit.value !== "") {
            const found = findPrefix(lit.value);
            if (!found) throw new Error(`${where}: ${name}: "${lit.value}" is not a known prefix`);
            prefix2 = found.symbol;
          }
        } else if (/^prefixUnit\s*\(/.test(prefixText)) {
          const algebra = parseUnitAlgebra(prefixText, lookup);
          if (!algebra.prefix) throw new Error(`${where}: ${name}: prefixUnit() is empty`);
          prefix2 = algebra.prefix.symbol;
        } else if (/^[A-Za-z][A-Za-z0-9_]*$/.test(prefixText)) {
          const ref = byName.get(prefixText);
          if (!ref) throw new Error(`${where}: ${name}: prefix variable "${prefixText}" is not defined`);
          if (ref.valueType !== "prefix" && ref.valueType !== "string") {
            throw new Error(`${where}: ${name}: "${prefixText}" is not a prefix`);
          }
          if ((ref.values?.length ?? 0) === 1) {
            const value = ref.values?.[0];
            if (typeof value === "string") prefix2 = value;
          } else {
            prefixRef = prefixText;
            dependencies.push(prefixText);
          }
        } else {
          throw new Error(`${where}: ${name}: cannot read prefix "${prefixText}"`);
        }
      }
      let unit2;
      let unitRef;
      if (unitText2 === "") {
        unit2 = parseUnitString("u");
      } else {
        const lit = readQuoted(unitText2);
        if (lit !== null && lit.rest.trim() === "") {
          unit2 = lit.value === "" ? parseUnitString("u") : parseUnitString(lit.value);
        } else if (/^unit\s*\(/.test(unitText2)) {
          const algebra = parseUnitAlgebra(unitText2, lookup);
          unit2 = algebra.unit;
          if (algebra.prefix) {
            if (prefix2 || prefixRef) throw new Error(`${where}: ${name}: stacked prefixes are not allowed`);
            prefix2 = algebra.prefix.symbol;
          }
        } else if (/^[A-Za-z][A-Za-z0-9_]*$/.test(unitText2)) {
          const ref = byName.get(unitText2);
          if (!ref) throw new Error(`${where}: ${name}: unit variable "${unitText2}" is not defined`);
          if (ref.valueType !== "unit" && ref.valueType !== "string") {
            throw new Error(`${where}: ${name}: "${unitText2}" is not a unit`);
          }
          if ((ref.values?.length ?? 0) === 1) {
            const value = ref.values?.[0];
            if (typeof value === "object" && "unit" in value && "factors" in value.unit) {
              unit2 = value.unit;
              if (value.prefix) {
                if (prefix2 || prefixRef) {
                  throw new Error(`${where}: ${name}: stacked prefixes are not allowed`);
                }
                prefix2 = value.prefix.symbol;
              }
            } else if (typeof value === "object" && "factors" in value) {
              unit2 = value;
            } else if (typeof value === "string") unit2 = parseUnitString(value);
          } else {
            unitRef = unitText2;
            dependencies.push(unitText2);
          }
        } else {
          const algebra = parseUnitAlgebra(unitText2, lookup);
          unit2 = algebra.unit;
          if (algebra.prefix) {
            if (prefix2 || prefixRef) throw new Error(`${where}: ${name}: stacked prefixes are not allowed`);
            prefix2 = algebra.prefix.symbol;
          }
        }
      }
      if ((prefix2 || prefixRef) && unit2) {
        if (unit2.factors.some((factor) => factor.prefix !== void 0)) {
          throw new Error(`${where}: ${name}: stacked prefixes are not allowed`);
        }
        const first = unit2.factors[0];
        if (unit2.factors.length === 1 && first !== void 0 && first.exponent === 1 && first.unit.namespace !== "abstract" && !first.unit.prefixable) {
          throw new Error(
            `${where}: ${name}: unit "${first.unit.symbol}" does not take a prefix`
          );
        }
      }
      const rand = parseRand(valueText3, where);
      const pick = rand === null ? /^pick\((.+)\)$/.exec(valueText3) : null;
      let pickValues;
      if (pick) {
        const parsed = parsePickArgs(pick[1] ?? "", where, name);
        if (parsed.some((part) => part.kind === "str")) {
          throw new Error(
            `${where}: ${name}: pick() for a quantity value must contain numbers or expressions, not strings`
          );
        }
        pickValues = parsed.map((part) => String(part.value));
        for (const expr of pickValues) {
          const substituted2 = substituteForEval(
            expr,
            env,
            stringNames,
            `${where}: pick() for ${name}`
          );
          const value = evalIn(substituted2, env, stringNames, `${where}: pick() for ${name}`);
          if (!Number.isFinite(value)) {
            throw new Error(`${where}: ${name}: pick() option "${expr}" is not a finite number`);
          }
        }
      }
      const base = {
        name,
        first: 0,
        last: 0,
        step: 1,
        fixed: rand === null && pick === null,
        valueType: "quantity",
        dependencies,
        quantity: {
          valueExpr: valueText3,
          fixedValue: Number.isFinite(Number(valueText3)) ? Number(valueText3) : void 0,
          prefix: prefix2,
          prefixRef,
          unit: unit2,
          unitRef
        }
      };
      if (rand) {
        pushOrReplace({
          ...base,
          kind: "rand",
          first: rand.first,
          last: rand.last,
          step: rand.step,
          fixed: false,
          ...rand.max_index !== void 0 ? { max_index: rand.max_index } : {}
        });
      } else if (pickValues) {
        pushOrReplace({
          ...base,
          kind: "exprPick",
          values: pickValues,
          fixed: false,
          dependencies: extractDependencies(
            pickValues.join(" "),
            /* @__PURE__ */ new Set([...Object.keys(env), ...byName.keys()])
          )
        });
      } else {
        pushOrReplace({ ...base, kind: "expr", expr: valueText3 });
      }
      continue;
    }
    const constructor = matchConstructor(rhs);
    if (constructor) {
      const which = constructor.name;
      const arg = constructor.arg;
      const deps = extractDependencies(arg, /* @__PURE__ */ new Set([...byName.keys()]));
      const lit = readQuoted(arg);
      let values;
      if (lit !== null && lit.rest.trim() === "") {
        values = which === "unit" ? [{ unit: parseUnitString(lit.value === "" ? "u" : lit.value) }] : [lit.value === "" ? "" : (() => {
          const found = findPrefix(lit.value);
          if (!found) throw new Error(`${where}: ${name}: "${lit.value}" is not a known prefix`);
          return found.symbol;
        })()];
      } else if (/^[A-Za-z][A-Za-z0-9_]*$/.test(arg)) {
        const ref = byName.get(arg);
        if (!ref) throw new Error(`${where}: ${name}: "${arg}" is not defined`);
        if (which === "unit") {
          if (ref.valueType === "unit") {
            values = [...ref.values ?? []];
          } else if (ref.valueType === "string") {
            values = (ref.values ?? []).map((value) => {
              if (typeof value !== "string") {
                throw new Error(`${where}: ${name}: unit pick contains a non-string value`);
              }
              return { unit: parseUnitString(value) };
            });
          } else {
            throw new Error(`${where}: ${name}: "${arg}" is not a unit or string variable`);
          }
        } else {
          if (ref.valueType === "prefix") {
            values = [...ref.values ?? []];
          } else if (ref.valueType === "string") {
            values = (ref.values ?? []).map((value) => {
              if (typeof value !== "string") {
                throw new Error(`${where}: ${name}: prefix pick contains a non-string value`);
              }
              const text = value;
              if (text === "") return "";
              const found = findPrefix(text);
              if (!found) {
                throw new Error(`${where}: ${name}: "${text}" is not a known prefix`);
              }
              return found.symbol;
            });
          } else {
            throw new Error(`${where}: ${name}: "${arg}" is not a prefix or string variable`);
          }
        }
      } else {
        const algebra = parseUnitAlgebra(arg, lookup);
        values = which === "unit" ? [{ unit: algebra.unit, prefix: algebra.prefix }] : [algebra.prefix?.symbol ?? ""];
      }
      pushOrReplace({
        name,
        first: 0,
        last: 0,
        step: 1,
        fixed: values.length === 1,
        kind: which === "unit" ? "unit" : "prefix",
        valueType: which === "unit" ? "unit" : "prefix",
        values,
        dependencies: deps
      });
      continue;
    }
    const quantityProduct = /^([+-]?\d+(?:\.\d+)?)\s*\*\s*(.+)$/.exec(rhs) ?? /^(.+?)\s*\*\s*([+-]?\d+(?:\.\d+)?)$/.exec(rhs);
    if (quantityProduct) {
      const numericText = /^[+-]?\d+(?:\.\d+)?$/.test(quantityProduct[1]) ? quantityProduct[1] : quantityProduct[2];
      const unitText2 = numericText === quantityProduct[1] ? quantityProduct[2] : quantityProduct[1];
      try {
        const algebra = parseUnitAlgebra(unitText2, lookup);
        if (algebra.unit.factors.length > 0) {
          pushOrReplace({
            name,
            first: 0,
            last: 0,
            step: 1,
            fixed: true,
            kind: "expr",
            valueType: "quantity",
            expr: rhs,
            quantity: {
              valueExpr: numericText,
              fixedValue: Number(numericText),
              prefix: algebra.prefix?.symbol,
              unit: algebra.unit
            },
            dependencies: extractDependencies(rhs, /* @__PURE__ */ new Set([...byName.keys()]))
          });
          continue;
        }
      } catch {
      }
    }
    if (/\bunit\s*\(|\bprefixUnit\s*\(|['"]/.test(rhs)) {
      try {
        const algebra = parseUnitAlgebra(rhs, lookup);
        if (algebra.unit.factors.length > 0) {
          const unitValue = { unit: algebra.unit, prefix: algebra.prefix };
          pushOrReplace({
            name,
            first: 0,
            last: 0,
            step: 1,
            fixed: true,
            kind: "unit",
            valueType: "unit",
            values: [unitValue],
            dependencies: extractDependencies(rhs, /* @__PURE__ */ new Set([...byName.keys()]))
          });
          continue;
        }
        if (algebra.prefix) {
          pushOrReplace({
            name,
            first: 0,
            last: 0,
            step: 1,
            fixed: true,
            kind: "prefix",
            valueType: "prefix",
            values: [algebra.prefix.symbol],
            dependencies: extractDependencies(rhs, /* @__PURE__ */ new Set([...byName.keys()]))
          });
          continue;
        }
      } catch {
      }
    }
    const p = /^pick\((.+)\)$/.exec(rhs);
    if (p) {
      const args = splitArgs(p[1] ?? "");
      if (args.length === 0) throw new Error(`${where}: pick() for ${name} is empty`);
      const quantityValues = [];
      const unitValues = [];
      const prefixValues = [];
      let allQuantity = true;
      let allUnit = true;
      let allPrefix = true;
      for (const arg of args) {
        const lit = readQuoted(arg);
        if (lit !== null) {
          allQuantity = false;
          allUnit = false;
          allPrefix = false;
          continue;
        }
        const quantity2 = parseQuantityLiteral(arg, lookup, where);
        if (quantity2) {
          quantityValues.push(quantity2);
          allUnit = false;
          allPrefix = false;
          continue;
        }
        allQuantity = false;
        const unitAlgebra = /^unit\s*\(|^prefixUnit\s*\(|^[A-Za-z][A-Za-z0-9_]*$/.test(arg) ? (() => {
          try {
            return parseUnitAlgebra(arg, lookup);
          } catch {
            return null;
          }
        })() : null;
        if (unitAlgebra) {
          if (/^prefixUnit\s*\(/.test(arg) || unitAlgebra.unit.factors.length === 0 && unitAlgebra.prefix) {
            prefixValues.push(unitAlgebra.prefix?.symbol ?? "");
            allQuantity = false;
            allUnit = false;
            continue;
          }
          unitValues.push({ unit: unitAlgebra.unit, prefix: unitAlgebra.prefix });
          allQuantity = false;
          allPrefix = false;
          continue;
        }
        allQuantity = false;
        allUnit = false;
        allPrefix = false;
      }
      if (allQuantity && quantityValues.length === args.length) {
        pushOrReplace({
          name,
          first: 0,
          last: 0,
          step: 1,
          fixed: false,
          kind: "quantityPick",
          valueType: "quantity",
          values: quantityValues,
          dependencies: []
        });
        continue;
      }
      if (allUnit && unitValues.length === args.length) {
        pushOrReplace({
          name,
          first: 0,
          last: 0,
          step: 1,
          fixed: false,
          kind: "unit",
          valueType: "unit",
          values: unitValues,
          dependencies: []
        });
        continue;
      }
      if (allPrefix && prefixValues.length === args.length) {
        pushOrReplace({
          name,
          first: 0,
          last: 0,
          step: 1,
          fixed: false,
          kind: "prefix",
          valueType: "prefix",
          values: prefixValues,
          dependencies: []
        });
        continue;
      }
      const parsed = parsePickArgs(p[1] ?? "", where, name);
      const hasString = parsed.some((part) => part.kind === "str");
      const hasExpr = parsed.some((part) => part.kind === "expr");
      if (hasString && (hasExpr || parsed.some((part) => part.kind === "num"))) {
        throw new Error(`${where}: pick() for ${name} mixes string and numeric values`);
      }
      if (hasString) {
        const values = parsed.map((x) => x.value);
        const valueSources = parsed.map((x) => x.source ?? x.value);
        pushOrReplace({
          name,
          first: 0,
          last: 0,
          step: 1,
          fixed: false,
          kind: "stringPick",
          valueType: "string",
          values,
          valueSources,
          dependencies: []
        });
        stringNames.add(name);
      } else if (!hasExpr) {
        const values = parsed.map((x) => x.value);
        const first = values[0] ?? 0;
        const last = values[values.length - 1] ?? first;
        pushOrReplace({
          name,
          first,
          last,
          step: 1,
          fixed: false,
          kind: "pick",
          valueType: "number",
          values,
          dependencies: []
        });
        env[name] = first;
      } else {
        const values = parsed.map((x) => String(x.value));
        let v2 = 0;
        for (const expr of values) {
          const substituted2 = substituteForEval(expr, env, stringNames, `${where}: pick() for ${name}`);
          checkExpression(substituted2, expr, where, lineNo, name, env, stringNames);
          v2 = evalIn(substituted2, env, stringNames, `${where}: pick() for ${name}`);
        }
        pushOrReplace({
          name,
          first: v2,
          last: v2,
          step: 1,
          fixed: false,
          kind: "exprPick",
          valueType: "number",
          values,
          dependencies: extractDependencies(values.join(" "), /* @__PURE__ */ new Set([...Object.keys(env), ...byName.keys()]))
        });
        env[name] = v2;
      }
      continue;
    }
    const r = parseRand(rhs, where);
    if (r) {
      const def = {
        name,
        first: r.first,
        last: r.last,
        step: r.step,
        fixed: false,
        kind: "rand",
        valueType: "number"
      };
      if (r.max_index !== void 0) def.max_index = r.max_index;
      pushOrReplace(def);
      env[name] = r.first;
      continue;
    }
    const stringLiteral = readQuoted(rhs);
    if (stringLiteral !== null && stringLiteral.rest.trim() === "") {
      pushOrReplace({
        name,
        first: 0,
        last: 0,
        step: 1,
        fixed: true,
        kind: "fixed",
        valueType: "string",
        values: [stringLiteral.value],
        dependencies: []
      });
      stringNames.add(name);
      continue;
    }
    if (/['"]/.test(rhs) || /\bunit\s*\(|\bprefixUnit\s*\(/.test(rhs) || /[*/^]/.test(rhs)) {
      const known = /* @__PURE__ */ new Set([...byName.keys()]);
      const hasUnit = [...known].some((n) => {
        const d = byName.get(n);
        return d?.valueType === "unit" || d?.valueType === "prefix";
      });
      if (hasUnit) {
        const algebra = parseUnitAlgebra(rhs, lookup);
        if (algebra.unit.factors.length > 0) {
          const unitValue = { unit: algebra.unit, prefix: algebra.prefix };
          pushOrReplace({
            name,
            first: 0,
            last: 0,
            step: 1,
            fixed: true,
            kind: "unit",
            valueType: "unit",
            values: [unitValue],
            dependencies: extractDependencies(rhs, known)
          });
          continue;
        }
      }
    }
    const quantityKnown = /* @__PURE__ */ new Set([...byName.keys()]);
    const quantityDeps = extractDependencies(rhs, quantityKnown).filter(
      (dep) => byName.get(dep)?.valueType === "quantity"
    );
    if (quantityDeps.length > 0) {
      pushOrReplace({
        name,
        first: 0,
        last: 0,
        step: 1,
        fixed: true,
        kind: "expr",
        valueType: "quantity",
        expr: rhs,
        dependencies: extractDependencies(rhs, quantityKnown)
      });
      continue;
    }
    if (rhs !== "" && Number.isFinite(Number(rhs))) {
      pushOrReplace({
        name,
        first: Number(rhs),
        last: Number(rhs),
        step: 1,
        fixed: true,
        kind: "fixed",
        valueType: "number",
        dependencies: []
      });
      env[name] = Number(rhs);
      continue;
    }
    const displayRef = findFirstDisplayRef(rhs, displayNames);
    if (displayRef !== null) {
      const displaySource = buildDisplaySource(rhs, env, displayNames);
      displayNames.add(name);
      pushOrReplace({
        name,
        kind: "display",
        expr: rhs,
        displaySource,
        first: 0,
        last: 0,
        step: 1,
        fixed: false,
        valueType: "number",
        dependencies: extractDependencies(rhs, /* @__PURE__ */ new Set([...Object.keys(env), ...byName.keys()]))
      });
      continue;
    }
    const substituted = substituteForEval(rhs, env, stringNames, `${where}: ${name}`);
    checkExpression(substituted, rhs, where, lineNo, name, env, stringNames);
    const v = evalIn(substituted, env, stringNames, `${where}: ${name} = ${rhs}`);
    if (!Number.isFinite(v)) throw new Error(`${where}: ${name} = ${rhs} is not a finite number`);
    pushOrReplace({
      name,
      first: v,
      last: v,
      step: 1,
      fixed: true,
      kind: "expr",
      valueType: "number",
      expr: rhs,
      dependencies: extractDependencies(rhs, /* @__PURE__ */ new Set([...Object.keys(env), ...byName.keys()]))
    });
    env[name] = v;
  }
  return { defs: out, links, warnings, displayNames };
}
function validateLinks(links, defs) {
  const byName = new Map(defs.map((d) => [d.name, d]));
  const seen = /* @__PURE__ */ new Set();
  for (const group of links) {
    const label = group.join(", ");
    if (isFlipped(group[0] ?? "")) {
      throw new Error(
        `rv-def: link(${label}): the first member cannot be flipped ("${linkName(group[0])}") \u2014 it sets the shared draw index`
      );
    }
    const randMembers = [];
    let leaderName = linkName(group[0] ?? "");
    let leaderCount = null;
    for (const member of group) {
      const name = linkName(member);
      const d = byName.get(name);
      if (!d) throw new Error(`rv-def: link(${label}): "${name}" is not defined`);
      if (d.kind === "fixed" && d.valueType !== "unit" && d.valueType !== "prefix") {
        throw new Error(`rv-def: link(${label}): "${name}" is a fixed value, not a drawable set`);
      }
      if (d.kind === "expr" || d.kind === "display" || d.valueType === "quantity" && d.kind !== "quantityPick" && d.kind !== "exprPick") {
        throw new Error(`rv-def: link(${label}): "${name}" is a computed value, not a drawable set`);
      }
      seen.add(name);
      if (d.kind === "rand") randMembers.push(d);
      const c = effectiveCount(d);
      if (leaderCount === null) {
        leaderCount = c;
        leaderName = name;
      } else if (leaderCount !== c) {
        const suffix = d.kind === "rand" && d.max_index !== void 0 ? ` (max_index = ${d.max_index})` : "";
        throw new Error(
          `rv-def: link(${label}): "${name}" has ${c} values${suffix} but "${leaderName}" has ${leaderCount} values. All members must have the same effective count.`
        );
      }
    }
    if (randMembers.length >= 2) {
      const ref = randMembers[0];
      for (let i = 1; i < randMembers.length; i++) {
        const m = randMembers[i];
        const same = Math.min(m.first, m.last) === Math.min(ref.first, ref.last) && Math.max(m.first, m.last) === Math.max(ref.first, ref.last) && m.step === ref.step && m.max_index === ref.max_index;
        if (!same) {
          const fmtRand = (d) => `rand(${d.first}, ${d.last}, ${d.step}${d.max_index !== void 0 ? `, ${d.max_index}` : ""})`;
          throw new Error(
            `rv-def: link(${label}): rand variables in a link group must share identical (min, max, step, max_index). "${ref.name}" is ${fmtRand(ref)}; "${m.name}" is ${fmtRand(m)}.`
          );
        }
      }
    }
  }
}

// src/parser/definitions/index.ts
function parseDefinitions(defBlock) {
  const vars = [];
  const links = [];
  const warnings = [];
  const displayNames = /* @__PURE__ */ new Set();
  const env = {};
  const stringNames = /* @__PURE__ */ new Set();
  if (defBlock) {
    const parsed = parseVars(defBlock, "rv-def", env, stringNames);
    vars.push(...parsed.defs);
    links.push(...parsed.links);
    warnings.push(...parsed.warnings);
    for (const name of parsed.displayNames) displayNames.add(name);
    validateLinks(links, vars);
    if (vars.length === 0) {
      throw new Error("## DEFINITIONS block is empty");
    }
  }
  return { vars, links, warnings, displayNames, env, stringNames };
}

// src/parser/distractors/index.ts
function isConditionable(valueType) {
  return valueType === "number" || valueType === "string" || valueType === "quantity";
}
function parseDistractorLinks(fence, vars, warnings) {
  if (fence === void 0) return [];
  const byName = new Map(vars.map((def) => [def.name, def]));
  const byAnchor = /* @__PURE__ */ new Map();
  const linked = /* @__PURE__ */ new Map();
  for (const rawLine of fence.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "") continue;
    const m = /^(.+?)\s*<-\s*([A-Za-z][A-Za-z0-9_]*)\s*$/.exec(line);
    if (!m) {
      throw new Error(
        `rv-distract: cannot read "${line}" \u2014 use "target, target <- anchor"`
      );
    }
    const anchorName = m[2] ?? "";
    const anchor = byName.get(anchorName);
    if (!anchor) {
      throw new Error(`rv-distract: anchor "${anchorName}" is not defined in rv-def`);
    }
    if (!isConditionable(anchor.valueType)) {
      throw new Error(
        `rv-distract: anchor "${anchorName}" is a ${anchor.valueType} value; anchors must be numeric, expression, string, or quantity`
      );
    }
    const targets = (m[1] ?? "").split(",").map((part) => part.trim()).filter((part) => part !== "");
    if (targets.length === 0) {
      throw new Error('rv-distract: missing target before "<-"');
    }
    for (const targetName of targets) {
      if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(targetName)) {
        throw new Error(`rv-distract: "${targetName}" is not a valid variable name`);
      }
      const target = byName.get(targetName);
      if (!target) {
        throw new Error(`rv-distract: target "${targetName}" is not defined in rv-def`);
      }
      if (!isConditionable(target.valueType)) {
        warnings.push({
          section: "distractors",
          message: `rv-distract: target "${targetName}" is a ${target.valueType} value and cannot be conditioned`
        });
        continue;
      }
      if (targetName === anchorName) {
        warnings.push({
          section: "distractors",
          message: `rv-distract: "${targetName}" cannot use itself as an anchor`
        });
        continue;
      }
      if (target.valueType === "string" && (anchor.valueType === "number" || anchor.valueType === "quantity")) {
        warnings.push({
          section: "distractors",
          message: `rv-distract: string target "${targetName}" cannot be conditioned by ${anchor.valueType} anchor "${anchorName}"`
        });
        continue;
      }
      const previous = linked.get(targetName);
      if (previous !== void 0 && previous !== anchorName) {
        warnings.push({
          section: "distractors",
          message: `rv-distract: "${targetName}" was already linked to "${previous}" \u2014 the last anchor "${anchorName}" wins`
        });
        const previousTargets = byAnchor.get(previous);
        if (previousTargets) {
          const remaining = previousTargets.filter((name) => name !== targetName);
          if (remaining.length === 0) byAnchor.delete(previous);
          else byAnchor.set(previous, remaining);
        }
      }
      linked.set(targetName, anchorName);
      const list = byAnchor.get(anchorName) ?? [];
      if (!list.includes(targetName)) list.push(targetName);
      byAnchor.set(anchorName, list);
    }
  }
  return [...byAnchor.entries()].map(([anchor, targets]) => ({ anchor, targets }));
}

// src/parser/explanations/index.ts
function parseExplanationSection(section) {
  const text = section.trim();
  return text !== "" ? text : void 0;
}

// src/parser/properties/yaml.ts
function stripYamlComment(raw) {
  let quote = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "#" && (i === 0 || /\s/.test(raw[i - 1]))) {
      return raw.slice(0, i).trimEnd();
    }
  }
  return raw;
}
function stripValueQuotes(raw) {
  let value = raw.trim();
  if (value.length >= 2 && (value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

// src/parser/properties/category.ts
function extractFolderCategory(path2, reviewDir) {
  const prefix2 = reviewDir.endsWith("/") ? reviewDir : `${reviewDir}/`;
  if (!path2.toLowerCase().startsWith(prefix2.toLowerCase())) return [];
  const rest = path2.slice(prefix2.length);
  const segs = rest.split("/");
  return segs.slice(0, -1).filter((s) => s !== "");
}
function extractDeclaredCategory(frontmatter) {
  if (!frontmatter) return [];
  const m = /^rv-category:\s*(.*)$/m.exec(frontmatter);
  if (!m) return [];
  const raw = stripValueQuotes(stripYamlComment((m[1] ?? "").trim()));
  if (!raw) return [];
  return raw.split("/").map((s) => s.trim()).filter((s) => s !== "");
}
function resolveCategory(folder, declared) {
  if (folder.length > 0) return { category: folder, categorySource: "folder" };
  if (declared.length > 0) return { category: declared, categorySource: "frontmatter" };
  return { category: [], categorySource: "none" };
}

// src/parser/properties/exclude.ts
function isExcluded(fmBody) {
  if (!fmBody) return false;
  const m = /^rv-exclude:\s*["']?([^\r\n"']*)/m.exec(fmBody);
  if (!m) return false;
  const val = stripValueQuotes(stripYamlComment(m[1] ?? "")).toLowerCase();
  return val !== "" && val !== "false" && val !== "no";
}

// src/parser/properties/priority.ts
function parsePriority(fmBody) {
  if (!fmBody) return { priority: 100 };
  const m = /^rv-priority:\s*(.+?)\s*$/m.exec(fmBody);
  if (!m) return { priority: 100 };
  const raw = stripValueQuotes(stripYamlComment(m[1] ?? ""));
  if (raw === "") return { priority: 100 };
  const n = Number(raw);
  if (!Number.isFinite(n)) {
    return {
      priority: 100,
      warning: `rv-priority: "${raw}" is not a finite number \u2014 falling back to 100`
    };
  }
  return { priority: Math.floor(n) };
}

// src/parser/questions/index.ts
function parseQuestionSection(section) {
  const variants = sectionBlocks(section);
  if (variants.length === 0) throw new Error('missing "## QUESTIONS" text');
  return variants;
}

// src/parser/parseNote.ts
function maskCode(content) {
  const out = content.split("");
  let i = 0;
  while (i < content.length) {
    if (content[i] !== "`") {
      i++;
      continue;
    }
    const openStart = i;
    while (i < content.length && content[i] === "`") i++;
    const fenceLen = i - openStart;
    const closeStart = findClosingRun(content, i, fenceLen);
    if (closeStart < 0) continue;
    const closeEnd = closeStart + fenceLen;
    const inner = content.slice(i, closeStart);
    const hasNewline = inner.includes("\n");
    const isRvFence = hasNewline && /^rv-/.test(inner);
    if (!isRvFence) {
      for (let k = openStart; k < closeEnd; k++) out[k] = " ";
    }
    i = closeEnd;
  }
  return out.join("");
}
function findClosingRun(content, from, fenceLen) {
  let j = from;
  while (j < content.length) {
    if (content[j] === "`") {
      const start = j;
      while (j < content.length && content[j] === "`") j++;
      if (j - start === fenceLen) return start;
    } else {
      j++;
    }
  }
  return -1;
}
function parseQuestionNote(path2, content, reviewDir) {
  const { frontmatter, sections, ignoredWarnings, literalSections, blocks } = extractBlocks(content);
  if (isExcluded(frontmatter)) return null;
  if (/<<rv:(?:var|eq|ev|expr|exprs|expressions):/.test(maskCode(content))) {
    throw new Error(
      "<<rv:var:X>>, <<rv:eq:X>>, <<rv:ev:EXPR>>, <<rv:expr:X>>, and <<rv:expressions:X>> are no longer supported. Use <<rv:expression:X>> (source/display form) or <<rv:val:X>> (value form). To display a computed expression inline, define it as a variable in ## DEFINITIONS and reference it via <<rv:expression:NAME>>."
    );
  }
  if (blocks.deprecated.length > 0) {
    const names = blocks.deprecated.join(", ");
    throw new Error(
      `rv-def: block ${names} is no longer supported \u2014 use "rv-def" under the "## DEFINITIONS" heading. See Rules.md.`
    );
  }
  const totalDistractFences = (content.match(/```rv-distract(?:ors)?[^\n]*\r?\n/g) ?? []).length;
  if (totalDistractFences > blocks.distractFenceCount) {
    throw new Error('rv-distract: the fence must appear inside "## DISTRACTORS"');
  }
  if (blocks.distractFenceCount > 1) {
    throw new Error("rv-distract: only one rv-distract fence is allowed per note");
  }
  const section = (name) => sections.get(name) ?? "";
  const warnings = [];
  const { priority, warning: priorityWarning } = parsePriority(frontmatter);
  if (priorityWarning) {
    warnings.push({ section: "general", message: priorityWarning });
  }
  const variants = parseQuestionSection(section(SECTIONS.QUESTIONS));
  const explanation = parseExplanationSection(section(SECTIONS.EXPLANATIONS));
  const answerSection = section(SECTIONS.ANSWERS);
  const rawAnswerBlocks = requireAnswerSection(
    answerSection,
    blocks.answerFenceCount,
    blocks.answerFence
  );
  const {
    vars,
    links,
    warnings: definitionWarnings,
    displayNames,
    env,
    stringNames
  } = parseDefinitions(blocks.defBlock);
  warnings.push(...definitionWarnings);
  const answers = parseAnswerSection({
    answerSection,
    distractorSection: section(SECTIONS.DISTRACTORS),
    answerFence: blocks.answerFence,
    answerFenceCount: blocks.answerFenceCount,
    rawAnswerBlocks,
    vars,
    stringNames,
    literalSections
  });
  warnings.push(...answers.warnings);
  const distractorLinks = parseDistractorLinks(blocks.distractFence, vars, warnings);
  for (const link of distractorLinks) {
    for (const target of link.targets) {
      const used = answers.distractorBlocks.some(
        (block) => new RegExp(
          `<<rv:(?:value|val|values|expression):${target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?::|>>)`
        ).test(block)
      );
      if (!used) {
        warnings.push({
          section: "distractors",
          message: `rv-distract: "${target}" is conditioned from "${link.anchor}" but is not used by any ## DISTRACTORS block`
        });
      }
    }
  }
  const knownNames = /* @__PURE__ */ new Set([
    ...Object.keys(env),
    ...stringNames,
    ...displayNames,
    ...vars.map((def) => def.name)
  ]);
  const varIndex = new Map(vars.map((v, i) => [v.name, i]));
  const checkBlockPlaceholders = (text, label) => {
    for (const ref of extractPlaceholders(text)) {
      if (!knownNames.has(ref.name)) {
        throw new Error(
          `${label}: <<rv:${ref.kind}:${ref.name}>> \u2014 "${ref.name}" is not defined in ## DEFINITIONS`
        );
      }
      if (ref.kind === "expression") {
        const expressionIndex = varIndex.get(ref.name);
        for (const arg of ref.args) {
          if (arg === ref.name) {
            throw new Error(
              `${label}: <<rv:expression:${ref.name}:${arg}>> \u2014 an expression cannot call itself`
            );
          }
          if (!knownNames.has(arg)) {
            throw new Error(
              `${label}: <<rv:expression:${ref.name}:${arg}>> \u2014 calling variable "${arg}" is not defined`
            );
          }
          if (stringNames.has(arg)) {
            throw new Error(
              `${label}: <<rv:expression:${ref.name}:${arg}>> \u2014 calling variable "${arg}" is a string; expression arguments must be numeric`
            );
          }
          const argIndex = varIndex.get(arg);
          if (argIndex !== void 0 && expressionIndex !== void 0 && argIndex >= expressionIndex) {
            throw new Error(
              `${label}: <<rv:expression:${ref.name}:${arg}>> \u2014 calling variable "${arg}" must be declared before "${ref.name}"`
            );
          }
        }
      }
    }
  };
  variants.forEach((block, i) => {
    if (!literalSections.has(SECTIONS.QUESTIONS)) {
      checkBlockPlaceholders(block, `## QUESTIONS block ${i + 1}`);
    }
  });
  answers.answerBlocks.forEach((block, i) => {
    if (!literalSections.has(SECTIONS.ANSWERS)) {
      checkBlockPlaceholders(block, `## ANSWERS block ${i + 1}`);
    }
  });
  answers.rawDistractorBlocks.forEach((block, i) => {
    if (!literalSections.has(SECTIONS.DISTRACTORS)) {
      checkBlockPlaceholders(block, `## DISTRACTORS block ${i + 1}`);
    }
  });
  if (explanation && !literalSections.has(SECTIONS.EXPLANATIONS)) {
    checkBlockPlaceholders(explanation, "## EXPLANATIONS");
  }
  const declared = extractDeclaredCategory(frontmatter);
  const folder = extractFolderCategory(path2, reviewDir);
  const { category, categorySource } = resolveCategory(folder, declared);
  const base = (path2.split("/").pop() ?? "").replace(/\.md$/, "");
  const common = {
    path: path2,
    title: base,
    variants,
    explanation,
    category,
    categorySource,
    declaredCategory: declared,
    warnings,
    ignoredWarnings,
    literalSections
  };
  return {
    ...common,
    answerMode: answers.answerMode,
    ...answers.answerSpec !== void 0 ? {
      answerFormat: answers.answerFormat,
      answerSpec: answers.answerSpec
    } : {},
    answerBlocks: answers.answerBlocks,
    numericAnswerBlocks: answers.numericAnswerBlocks,
    distractorBlocks: answers.distractorBlocks,
    vars,
    links,
    answerName: answers.answerName,
    answerValNames: answers.answerValNames,
    distractorLinks,
    priority
  };
}

// src/util/paths.ts
function trimSlashes(path2) {
  return path2.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "").replace(/\/{2,}/g, "/");
}
function relativeToReview(path2, reviewDir) {
  const root = trimSlashes(reviewDir);
  const full = path2.replace(/\\/g, "/");
  if (!root) return full;
  if (full === root) return "";
  if (!full.startsWith(`${root}/`)) return null;
  return full.slice(root.length + 1);
}

// src/session/rng.ts
function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function shuffleSeeded(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function generateRandomSeedInput() {
  return 1 + Math.floor(Math.random() * 2e9);
}
function canonicalSelectionString(config) {
  return `count=${config.count === "all" ? "all" : config.count}|trim=${config.trim}`;
}
function deriveSessionSeed(seedInput, config, relativePaths) {
  const pathsStr = [...relativePaths].sort().join("\n");
  return hashString(`${seedInput}|${canonicalSelectionString(config)}|${pathsStr}`);
}
function deriveStreamSeed(sessionSeed, streamName, extra = "") {
  return hashString(`${streamName}|${sessionSeed}|${extra}`);
}

// src/session/order.ts
function orderPool(subset, order, rng) {
  switch (order) {
    case "source":
      return subset.slice();
    case "random":
      return shuffleSeeded(subset, rng);
    case "priority":
      return subset.slice().sort((a, b) => a.priority - b.priority || a.path.localeCompare(b.path));
    case "priority-random": {
      const groups = /* @__PURE__ */ new Map();
      for (const q of subset) {
        if (!groups.has(q.priority)) groups.set(q.priority, []);
        groups.get(q.priority).push(q);
      }
      const out = [];
      const priorities = [...groups.keys()].sort((a, b) => a - b);
      for (const p of priorities) {
        out.push(...shuffleSeeded(groups.get(p), rng));
      }
      return out;
    }
  }
}

// src/session/distractors/condition.ts
function isQuantityValue3(value) {
  return typeof value === "object" && value !== null && "canonical" in value && "unit" in value;
}
function isUnitValue2(value) {
  return typeof value === "object" && value !== null && "unit" in value && "factors" in value.unit && !("canonical" in value);
}
function displayedMagnitude(value) {
  const scale = value.unit.scale * prefixScale(value.prefix);
  return (value.canonical - (value.unit.offset ?? 0)) / scale;
}
function asQuantity(magnitude, unit2, prefix2) {
  return {
    canonical: magnitude * unit2.scale * prefixScale(prefix2) + (unit2.offset ?? 0),
    unit: unit2,
    prefix: prefix2
  };
}
function defaultPolicy(unit2, prefix2) {
  return {
    id: "",
    valueName: "",
    type: "number",
    unitSystem: unit2.namespace,
    unit: unit2,
    unitMode: "expanded",
    display: "atomic",
    prefix: prefix2,
    prefixPolicy: "any",
    allowedPrefixes: "auto",
    precision: { kind: "sigfigs", min: 3, max: 15 },
    notation: "auto",
    unitOptional: false,
    tol: 0,
    relTol: 0
  };
}
function formatQuantity(value, policy, math = false) {
  const base = policy ?? defaultPolicy(value.unit, value.prefix);
  return fmtQuantity(
    value.canonical,
    {
      ...base,
      unit: value.unit,
      prefix: value.prefix,
      unitLabel: void 0
    },
    { math }
  );
}
function stringValue(value) {
  if (typeof value === "string") return value;
  if (typeof value === "number") return fmt(value);
  if (isQuantityValue3(value)) return fmtQuantityValue(value);
  if (isUnitValue2(value)) return describeUnitWithPrefix(value.unit, value.prefix);
  return "";
}
function conditionDistractors(q, resolved) {
  const values = { ...resolved.values };
  const conditions = /* @__PURE__ */ new Map();
  const warnings = [];
  for (const link of q.distractorLinks ?? []) {
    const anchorValue = resolved.values[link.anchor];
    if (anchorValue === void 0) {
      warnings.push({
        section: "distractors",
        message: `rv-distract: anchor "${link.anchor}" did not resolve for this draw`
      });
      continue;
    }
    if (!q.answerValNames.includes(link.anchor)) {
      warnings.push({
        section: "distractors",
        message: `rv-distract: anchor "${link.anchor}" is not used by the current answer variant`
      });
    }
    const anchorPolicy = q.answerSpec?.slots.find(
      (slot) => slot.valueName === link.anchor
    );
    for (const target of link.targets) {
      const targetValue = resolved.values[target];
      if (targetValue === void 0) {
        warnings.push({
          section: "distractors",
          message: `rv-distract: target "${target}" did not resolve for this draw`
        });
        continue;
      }
      if (isUnitValue2(targetValue)) {
        warnings.push({
          section: "distractors",
          message: `rv-distract: unit target "${target}" cannot be conditioned`
        });
        continue;
      }
      let converted;
      let valueText3;
      if (isQuantityValue3(anchorValue)) {
        let magnitude;
        if (typeof targetValue === "number") {
          magnitude = targetValue;
        } else if (isQuantityValue3(targetValue)) {
          magnitude = displayedMagnitude(targetValue);
        } else {
          warnings.push({
            section: "distractors",
            message: `rv-distract: string target "${target}" cannot be conditioned by quantity anchor "${link.anchor}"`
          });
          continue;
        }
        const qty = asQuantity(magnitude, anchorValue.unit, anchorValue.prefix);
        converted = qty;
        valueText3 = (math) => formatQuantity(qty, anchorPolicy, math);
      } else if (typeof anchorValue === "number") {
        let numeric;
        if (typeof targetValue === "number") numeric = targetValue;
        else if (isQuantityValue3(targetValue)) numeric = displayedMagnitude(targetValue);
        else {
          warnings.push({
            section: "distractors",
            message: `rv-distract: string target "${target}" cannot be conditioned by numeric anchor "${link.anchor}"`
          });
          continue;
        }
        converted = numeric;
        const text = fmt(numeric);
        valueText3 = () => text;
      } else if (typeof anchorValue === "string") {
        converted = stringValue(targetValue);
        const text = converted;
        valueText3 = () => text;
      } else {
        warnings.push({
          section: "distractors",
          message: `rv-distract: anchor "${link.anchor}" is not a supported anchor type`
        });
        continue;
      }
      const originalSource = resolved.sources[target];
      const sourceText = typeof originalSource === "string" ? originalSource : originalSource === void 0 ? target : stringValue(originalSource);
      const canonicalSource = () => {
        if (typeof originalSource !== "string" || originalSource.includes("<<rv:")) {
          return sourceText;
        }
        try {
          return renderExpression(originalSource, { values: /* @__PURE__ */ new Map() });
        } catch {
          return sourceText;
        }
      };
      const expressionSource = (math) => {
        const source = canonicalSource();
        if (!isQuantityValue3(anchorValue)) return source;
        const unit2 = namedUnitFor(anchorValue.unit) ?? anchorValue.unit;
        const unitText2 = math ? describeUnitLatex(unit2, anchorValue.prefix) : describeUnitWithPrefix(unit2, anchorValue.prefix);
        if (unitText2 === "") return `(${source})`;
        return `(${source})${math ? "\\," : " "}${unitText2}`;
      };
      conditions.set(target, {
        valueText: valueText3,
        expressionSource,
        expressionValueText: valueText3
      });
      values[target] = converted;
    }
  }
  return { values, conditions, warnings };
}
function fillConditionedDistractor(block, resolved, conditioned, literal, formatted) {
  if (literal) return block;
  let text = block.replace(
    /<<rv:expression:([^:>]+)(?::([^>]*))?>>/g,
    (match, rawName, args, offset) => {
      const condition = conditioned.conditions.get(rawName.trim());
      if (!condition) return match;
      const math = isInsideMath(block, offset);
      return args === void 0 ? condition.expressionSource(math) : condition.expressionValueText(math);
    }
  );
  text = text.replace(
    /<<rv:(?:value|val|values):([^>]*?)>>/g,
    (match, rawName, offset) => {
      const condition = conditioned.conditions.get(rawName.trim());
      if (!condition) return match;
      return condition.valueText(isInsideMath(text, offset));
    }
  );
  return fillPlaceholders(
    text,
    conditioned.values,
    resolved.sources,
    resolved.displaySources,
    { formatted }
  );
}

// src/parser/definitions/quantityEval.ts
var DIMENSIONLESS = {
  factors: [],
  dim: ZERO_DIM,
  scale: 1,
  namespace: "si"
};
function isQuantity(value) {
  return typeof value === "object" && value !== null && "canonical" in value && "unit" in value;
}
function mergeFactors2(a, b, divide) {
  const merged = /* @__PURE__ */ new Map();
  const add = (factor, sign) => {
    const key = `${factor.unit.symbol}|${factor.prefix?.symbol ?? ""}`;
    const existing = merged.get(key);
    if (existing) existing.exponent += factor.exponent * sign;
    else merged.set(key, { ...factor, exponent: factor.exponent * sign });
  };
  for (const factor of a.factors) add(factor, 1);
  for (const factor of b.factors) add(factor, divide ? -1 : 1);
  return [...merged.values()].filter((factor) => factor.exponent !== 0);
}
function combineUnits(a, b, divide) {
  if (a.namespace !== b.namespace) {
    throw new Error("cannot mix SI and abstract units in one quantity expression");
  }
  return {
    factors: mergeFactors2(a, b, divide),
    dim: addDim(a.dim, scaleDim(b.dim, divide ? -1 : 1)),
    scale: divide ? a.scale / b.scale : a.scale * b.scale,
    namespace: a.namespace
  };
}
function powerUnit(unit2, exponent) {
  return {
    factors: unit2.factors.map((factor) => ({ ...factor, exponent: factor.exponent * exponent })),
    dim: scaleDim(unit2.dim, exponent),
    scale: Math.pow(unit2.scale, exponent),
    namespace: unit2.namespace
  };
}
function quantity(value, unit2 = DIMENSIONLESS) {
  return { canonical: value * unit2.scale, unit: unit2 };
}
function asQuantity2(value) {
  return isQuantity(value) ? value : quantity(value);
}
function dimensionless(unit2) {
  return unit2.dim.every((entry) => entry === 0);
}
function addValues(a, b, sign) {
  if (typeof a === "number" && typeof b === "number") return a + sign * b;
  const left = asQuantity2(a);
  const right = asQuantity2(b);
  if (!dimEquals(left.unit.dim, right.unit.dim)) {
    throw new Error("quantity addition requires the same dimension");
  }
  return {
    canonical: left.canonical + sign * right.canonical,
    unit: left.unit,
    prefix: left.prefix
  };
}
function multiplyValues(a, b) {
  if (typeof a === "number" && typeof b === "number") return a * b;
  if (typeof a === "number") {
    const q = asQuantity2(b);
    return { canonical: a * q.canonical, unit: q.unit, prefix: q.prefix };
  }
  if (typeof b === "number") {
    const q = asQuantity2(a);
    return { canonical: q.canonical * b, unit: q.unit, prefix: q.prefix };
  }
  const left = asQuantity2(a);
  const right = asQuantity2(b);
  return {
    canonical: left.canonical * right.canonical,
    unit: combineUnits(left.unit, right.unit, false)
  };
}
function divideValues(a, b) {
  if (typeof a === "number" && typeof b === "number") return a / b;
  if (typeof a === "number") {
    const q = asQuantity2(b);
    return {
      canonical: a / q.canonical,
      unit: powerUnit(q.unit, -1)
    };
  }
  if (typeof b === "number") {
    const q = asQuantity2(a);
    return { canonical: q.canonical / b, unit: q.unit, prefix: q.prefix };
  }
  const left = asQuantity2(a);
  const right = asQuantity2(b);
  return {
    canonical: left.canonical / right.canonical,
    unit: combineUnits(left.unit, right.unit, true)
  };
}
function powerValues(a, exponent) {
  if (typeof a === "number") return Math.pow(a, exponent);
  if (!Number.isInteger(exponent)) {
    throw new Error("quantity exponents must be integers");
  }
  const q = asQuantity2(a);
  return {
    canonical: Math.pow(q.canonical, exponent),
    unit: powerUnit(q.unit, exponent)
  };
}
var TypedParser = class _TypedParser {
  constructor(source, values) {
    this.source = source;
    this.values = values;
    this.i = 0;
    this.lastExplicit = false;
  }
  parse() {
    const value = this.parseAdditive();
    this.skip();
    if (this.i < this.source.length) {
      throw new Error(`unexpected "${this.source[this.i]}" in quantity expression`);
    }
    return value;
  }
  skip() {
    while (/\s/.test(this.source[this.i] ?? "")) this.i++;
  }
  peek() {
    return this.source[this.i];
  }
  readNumber() {
    const m = /^(\d+\.?\d*|\.\d+)/.exec(this.source.slice(this.i));
    if (!m) return null;
    this.i += m[0].length;
    return Number(m[0]);
  }
  readName() {
    this.lastExplicit = false;
    if (this.source.startsWith("\\variable{", this.i) || this.source.startsWith("\\var{", this.i)) {
      const open = this.source.indexOf("{", this.i);
      const close = this.source.indexOf("}", open + 1);
      if (close < 0) throw new Error('missing "}" after \\variable');
      const name = this.source.slice(open + 1, close).trim();
      this.i = close + 1;
      this.lastExplicit = true;
      return name;
    }
    const m = /^[A-Za-z][A-Za-z0-9_]*/.exec(this.source.slice(this.i));
    if (!m) return null;
    this.i += m[0].length;
    return m[0];
  }
  parseAdditive() {
    let value = this.parseMultiplicative();
    for (; ; ) {
      this.skip();
      const op = this.peek();
      if (op !== "+" && op !== "-") break;
      this.i++;
      const right = this.parseMultiplicative();
      value = addValues(value, right, op === "+" ? 1 : -1);
    }
    return value;
  }
  parseMultiplicative() {
    let value = this.parseUnary();
    for (; ; ) {
      this.skip();
      const op = this.peek();
      if (op === "*" || op === "/") {
        this.i++;
        const right = this.parseUnary();
        value = op === "*" ? multiplyValues(value, right) : divideValues(value, right);
        continue;
      }
      if (op !== void 0 && /[A-Za-z0-9(\\]/.test(op)) {
        const right = this.parseUnary();
        value = multiplyValues(value, right);
        continue;
      }
      break;
    }
    return value;
  }
  parsePower() {
    let value = this.parsePrimary();
    this.skip();
    if (this.peek() === "^") {
      this.i++;
      this.skip();
      value = powerValues(value, this.parseExponent());
    }
    return value;
  }
  /** Exponents bind right-to-left, matching the shared math evaluator:
   *  `a^b^c` = `a^(b^c)`, while `(a^b)^c` = `a^(b*c)`. */
  parseExponent() {
    this.skip();
    if (this.peek() === "-") {
      this.i++;
      return -this.parseExponent();
    }
    if (this.peek() === "+") {
      this.i++;
      return this.parseExponent();
    }
    const value = this.peek() === "{" ? this.parseBracedExponent() : this.parseUnary();
    if (typeof value !== "number") throw new Error("quantity exponent must be a number");
    this.skip();
    if (this.peek() === "^") {
      this.i++;
      this.skip();
      return Math.pow(value, this.parseExponent());
    }
    return value;
  }
  parseBracedExponent() {
    this.i++;
    const start = this.i;
    let depth = 1;
    while (depth > 0 && this.i < this.source.length) {
      const ch = this.source[this.i];
      if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) break;
      }
      this.i++;
    }
    if (depth !== 0) throw new Error('missing "}" after "^" in quantity expression');
    const inner = this.source.slice(start, this.i);
    this.i++;
    return new _TypedParser(inner, this.values).parse();
  }
  parseUnary() {
    this.skip();
    if (this.peek() === "-") {
      this.i++;
      const value = this.parseUnary();
      return typeof value === "number" ? -value : { ...value, canonical: -value.canonical };
    }
    if (this.peek() === "+") {
      this.i++;
      return this.parseUnary();
    }
    return this.parsePower();
  }
  parsePrimary() {
    this.skip();
    const ch = this.peek();
    if (ch === "(") {
      this.i++;
      const value2 = this.parseAdditive();
      this.skip();
      if (this.peek() !== ")") throw new Error('missing ")" in quantity expression');
      this.i++;
      return value2;
    }
    const num = this.readNumber();
    if (num !== null) return num;
    const name = this.readName();
    if (name === null) throw new Error(`unexpected "${ch ?? "end"}" in quantity expression`);
    this.skip();
    if (this.peek() === "(") {
      this.i++;
      const arg = this.parseAdditive();
      this.skip();
      if (this.peek() !== ")") throw new Error('missing ")" in function call');
      this.i++;
      return this.call(name, arg);
    }
    if (name.length > 1 && !this.lastExplicit) {
      throw new Error(`multi-character variable "${name}" requires \\variable{${name}}`);
    }
    const value = this.values[name];
    if (typeof value === "number") return value;
    if (isQuantity(value)) return value;
    throw new Error(`"${name}" is not a numeric or quantity definition`);
  }
  call(name, arg) {
    switch (name) {
      case "abs":
        return typeof arg === "number" ? Math.abs(arg) : { ...arg, canonical: Math.abs(arg.canonical) };
      case "sqrt": {
        if (typeof arg === "number") return Math.sqrt(arg);
        const unit2 = arg.unit;
        if (!unit2.dim.every((entry) => entry % 2 === 0)) {
          throw new Error("sqrt() requires even unit exponents");
        }
        return {
          canonical: Math.sqrt(arg.canonical),
          unit: {
            factors: unit2.factors.map((factor) => ({
              ...factor,
              exponent: factor.exponent / 2
            })),
            dim: scaleDim(unit2.dim, 0.5),
            scale: Math.sqrt(unit2.scale),
            namespace: unit2.namespace
          }
        };
      }
      case "sin":
      case "cos":
      case "tan": {
        const q = asQuantity2(arg);
        const angle = q.unit.factors.some(
          (factor) => factor.unit.quantity === "angle"
        );
        if (!dimensionless(q.unit) && !angle) {
          throw new Error(`${name}() requires an angle or dimensionless value`);
        }
        const radians = q.canonical;
        return name === "sin" ? Math.sin(radians) : name === "cos" ? Math.cos(radians) : Math.tan(radians);
      }
      case "log":
      case "ln":
      case "exp": {
        const q = asQuantity2(arg);
        if (!dimensionless(q.unit)) throw new Error(`${name}() requires a dimensionless value`);
        const x = q.canonical;
        return name === "log" ? Math.log10(x) : name === "ln" ? Math.log(x) : Math.exp(x);
      }
      case "min":
      case "max": {
        if (typeof arg === "number") return arg;
        return arg;
      }
      default:
        throw new Error(`unsupported quantity function "${name}"`);
    }
  }
};
function evaluateQuantityExpression(source, values) {
  return new TypedParser(source, values).parse();
}

// src/session/resolve.ts
function isQuantityValue4(value) {
  return typeof value === "object" && value !== null && "canonical" in value && "unit" in value;
}
function isUnitExpr2(value) {
  return typeof value === "object" && value !== null && "factors" in value;
}
function isUnitValue3(value) {
  return typeof value === "object" && value !== null && "unit" in value && "factors" in value.unit && !("canonical" in value);
}
var valueText2 = (v) => {
  if (typeof v === "string") return `"${v}"`;
  if (isQuantityValue4(v)) return fmtQuantityValue(v);
  if (isUnitValue3(v)) return describeUnitWithPrefix(v.unit, v.prefix);
  if (isUnitExpr2(v)) return describeUnit(v);
  return fmt(v ?? NaN);
};
var describe = (names, values) => names.map((n) => `${n} = ${valueText2(values[n])}`).join(", ");
function substituteForEval2(src, numeric) {
  return src.replace(/<<rv:(expr|exprs|val|values|value):([^>]*?)>>/g, (_whole, kind, raw) => {
    const name = raw.trim();
    const v = numeric[name];
    if (v === void 0) {
      throw new Error(`cannot substitute <<rv:${kind}:${name}>> \u2014 "${name}" is not a finite number`);
    }
    return `(${v})`;
  });
}
function resolve(defs, given) {
  const values = {};
  const sources = {};
  const displaySources = {};
  const numeric = {};
  for (const d of defs) {
    if (d.kind === "display") {
      displaySources[d.name] = d.displaySource ?? d.expr ?? "";
      continue;
    }
    if (d.valueType === "quantity" && !d.quantity && d.expr) {
      const value = evaluateQuantityExpression(d.expr, values);
      const quantity2 = typeof value === "number" ? { canonical: value, unit: DIMENSIONLESS_UNIT } : value;
      values[d.name] = quantity2;
      sources[d.name] = d.expr;
      continue;
    }
    if (d.valueType === "quantity" && d.quantity) {
      const spec = d.quantity;
      let magnitude;
      if (d.kind === "rand") {
        magnitude = typeof given[d.name] === "number" ? given[d.name] : d.first;
      } else if (d.kind === "exprPick" && (d.values?.length ?? 0) > 0) {
        const rawIndex = given[d.name];
        const index = typeof rawIndex === "number" ? rawIndex : 0;
        const values2 = d.values ?? [];
        const rawPicked = values2[index] ?? values2[0];
        const picked = typeof rawPicked === "string" ? rawPicked : "0";
        magnitude = evaluate(substituteForEval2(picked, numeric), numeric);
      } else if (spec.fixedValue !== void 0) {
        magnitude = spec.fixedValue;
      } else {
        const quantityOperands = (d.dependencies ?? []).filter(
          (name) => defs.find((def) => def.name === name)?.valueType === "quantity"
        );
        if (quantityOperands.length > 0) {
          const result = evaluateQuantityExpression(spec.valueExpr, values);
          if (isQuantityValue4(result)) {
            throw new Error(
              `rv-def: "${d.name}" uses quantity definitions (${quantityOperands.join(", ")}), so "${spec.valueExpr}" already has a unit. Remove the explicit unit and write ${d.name} = ${spec.valueExpr}.`
            );
          }
          if (typeof result !== "number" || !Number.isFinite(result)) {
            throw new Error(
              `rv-def: "${d.name}" = ${spec.valueExpr} is not a finite number`
            );
          }
          magnitude = result;
        } else {
          magnitude = evaluate(substituteForEval2(spec.valueExpr, numeric), numeric);
        }
      }
      let prefix2 = spec.prefix ? findPrefix(spec.prefix) : void 0;
      if (spec.prefixRef !== void 0) {
        const picked = values[spec.prefixRef];
        if (typeof picked === "string") {
          prefix2 = picked.trim() === "" ? void 0 : findPrefix(picked);
        }
      }
      let unit2 = spec.unit;
      if (spec.unitRef !== void 0) {
        const picked = values[spec.unitRef];
        if (isUnitValue3(picked)) {
          unit2 = picked.unit;
          if (picked.prefix) prefix2 = picked.prefix;
        } else if (isUnitExpr2(picked)) {
          unit2 = picked;
        } else if (typeof picked === "string") {
          unit2 = parseUnitStringSafe(picked);
        }
      }
      if (!unit2) unit2 = parseUnitStringSafe("u");
      const canonical = magnitude * prefixScale(prefix2) * unit2.scale + (unit2.offset ?? 0);
      const quantity2 = { canonical, unit: unit2, prefix: prefix2 };
      values[d.name] = quantity2;
      sources[d.name] = spec.valueExpr;
      continue;
    }
    let val;
    let src;
    if (d.kind === "quantityPick") {
      val = given[d.name] ?? d.values?.[0] ?? 0;
      src = val;
    } else if (d.kind === "unit" || d.kind === "prefix") {
      let index = -1;
      const sourceName = d.dependencies?.[0];
      if (sourceName !== void 0 && (d.values?.length ?? 0) > 1) {
        const sourceDef = defs.find((def) => def.name === sourceName);
        const picked = given[sourceName] ?? values[sourceName];
        index = (sourceDef?.values ?? []).findIndex((value) => value === picked);
      }
      val = index >= 0 ? d.values[index] ?? d.values?.[0] ?? "" : given[d.name] ?? d.values?.[0] ?? "";
      src = val;
    } else if (d.valueType === "string" && d.kind !== "stringPick") {
      val = given[d.name] ?? d.values?.[0] ?? "";
      src = val;
    } else if (d.kind === "exprPick") {
      const idx = given[d.name];
      const expr = d.values[idx];
      val = evaluate(substituteForEval2(expr, numeric), numeric);
      src = expr;
    } else if (d.kind === "expr") {
      val = evaluate(substituteForEval2(d.expr, numeric), numeric);
      src = d.expr;
    } else if (d.name in given) {
      val = given[d.name] ?? d.first;
      if (d.kind === "stringPick") {
        const idx = (d.values ?? []).indexOf(val);
        src = idx >= 0 ? d.valueSources?.[idx] ?? val : val;
      } else {
        src = val;
      }
    } else if (d.kind === "stringPick") {
      val = d.values?.[0] ?? "";
      src = d.valueSources?.[0] ?? val;
    } else {
      val = d.first;
      src = val;
    }
    values[d.name] = val;
    sources[d.name] = src;
    if (typeof val === "number") numeric[d.name] = val;
  }
  return { values, sources, displaySources };
}
function parseUnitStringSafe(text) {
  try {
    return parseUnitExpr(text, "si");
  } catch {
    return parseUnitExpr(text, "abstract");
  }
}
function computeAnswer(q, values) {
  const v = values[q.answerName];
  return typeof v === "number" ? v : NaN;
}

// src/session/draws.ts
var round = (n) => Math.round(n * 1e9) / 1e9;
var MAX_ALTERNATIVES = 60;
function uniformInclusive(min, max, rng) {
  return min + Math.floor(rng() * (max - min + 1));
}
function sampleIndices(length, rng, limit) {
  if (length <= 0) return [];
  if (length <= limit) return Array.from({ length }, (_, index) => index);
  const chosen = /* @__PURE__ */ new Set();
  const attempts = limit * 4;
  for (let i = 0; i < attempts && chosen.size < limit; i++) {
    chosen.add(Math.floor(rng() * length));
  }
  if (chosen.size < limit) {
    const stride = Math.max(1, Math.floor(length / limit));
    for (let i = 0; i < length && chosen.size < limit; i += stride) {
      chosen.add(i);
    }
  }
  return [...chosen];
}
function drawableAlternatives(def, rng, limit = MAX_ALTERNATIVES) {
  if (def.kind === "rand" || def.kind === "exprPick") return inRange(def, rng);
  const values = def.values ?? [];
  if (values.length <= limit) return values.slice();
  return sampleIndices(values.length, rng, limit).map((index) => values[index]);
}
function buildMaxIndexSample(first, last, step, k) {
  const low = Math.min(first, last);
  const high = Math.max(first, last);
  const n = Math.floor((high - low) / step + 1e-9) + 1;
  const kk = Math.min(k, n);
  if (kk === n) return { gap: 1, max_offset: 0, count: n };
  if (kk === 1) return { gap: 0, max_offset: n - 1, count: 1 };
  const gap = Math.floor((n - 1) / (kk - 1));
  const max_offset = n - 1 - (kk - 1) * gap;
  return { gap, max_offset, count: kk };
}
function randDirection(d) {
  return d.last < d.first ? -1 : 1;
}
function randAt(d, position) {
  return round(d.first + randDirection(d) * d.step * position);
}
function stepCount(d) {
  if ((d.kind === "pick" || d.kind === "stringPick" || d.kind === "unit" || d.kind === "prefix" || d.kind === "quantityPick") && d.values) {
    return d.values.length - 1;
  }
  return d.fixed ? 0 : Math.floor(Math.abs(d.last - d.first) / d.step + 1e-9);
}
function draw(d, rng) {
  if (d.kind === "exprPick") {
    return uniformInclusive(0, d.values.length - 1, rng);
  }
  if ((d.kind === "pick" || d.kind === "stringPick" || d.kind === "unit" || d.kind === "prefix" || d.kind === "quantityPick") && d.values && d.values.length > 0) {
    return d.values[uniformInclusive(0, d.values.length - 1, rng)] ?? 0;
  }
  if (d.kind === "rand" && d.max_index !== void 0) {
    const { gap, max_offset, count } = buildMaxIndexSample(d.first, d.last, d.step, d.max_index);
    const offset = uniformInclusive(0, max_offset, rng);
    const idx = uniformInclusive(0, count - 1, rng);
    return randAt(d, offset + idx * gap);
  }
  return randAt(d, uniformInclusive(0, stepCount(d), rng));
}
function drawAll(defs, links, rng) {
  const drawn = {};
  const linked = /* @__PURE__ */ new Set();
  for (const group of links) {
    const leader = defs.find((d) => d.name === linkName(group[0] ?? ""));
    if (!leader) continue;
    const members = group.map((member) => ({
      def: defs.find((d) => d.name === linkName(member)),
      flip: isFlipped(member)
    })).filter((m) => !!m.def);
    if (members.length === 0) continue;
    const count = effectiveCount(leader);
    if (count === 0) continue;
    let offset = 0;
    let gap = 1;
    const anyRand = members.find((m) => m.def.kind === "rand")?.def;
    if (anyRand) {
      const k = anyRand.max_index !== void 0 ? anyRand.max_index : count;
      const sample = buildMaxIndexSample(anyRand.first, anyRand.last, anyRand.step, k);
      offset = uniformInclusive(0, sample.max_offset, rng);
      gap = sample.gap;
    }
    const idx = uniformInclusive(0, count - 1, rng);
    for (const m of members) {
      const def = m.def;
      const memberIdx = m.flip ? count - 1 - idx : idx;
      if (def.kind === "rand") {
        drawn[def.name] = randAt(def, offset + memberIdx * gap);
      } else if (def.kind === "pick" || def.kind === "stringPick" || def.kind === "unit" || def.kind === "prefix" || def.kind === "quantityPick") {
        drawn[def.name] = def.values?.[memberIdx] ?? 0;
      } else if (def.kind === "exprPick") {
        drawn[def.name] = memberIdx;
      }
      linked.add(def.name);
    }
  }
  for (const d of defs) {
    if (linked.has(d.name)) continue;
    if (!d.fixed) drawn[d.name] = draw(d, rng);
  }
  return drawn;
}
function inRange(d, rng) {
  if (d.kind === "exprPick") return d.values.map((_, i) => i);
  if (d.kind === "unit" || d.kind === "prefix" || d.kind === "quantityPick") return [];
  if ((d.kind === "pick" || d.kind === "stringPick") && d.values) {
    const numeric = d.values.filter((v) => typeof v === "number");
    if (numeric.length <= MAX_ALTERNATIVES) return numeric;
    return sampleIndices(numeric.length, rng, MAX_ALTERNATIVES).map(
      (index) => numeric[index]
    );
  }
  const n = stepCount(d);
  if (n < MAX_ALTERNATIVES) {
    return Array.from({ length: n + 1 }, (_, k) => randAt(d, k));
  }
  const picks = /* @__PURE__ */ new Set();
  for (let attempts = 0; attempts < MAX_ALTERNATIVES * 10 && picks.size < MAX_ALTERNATIVES; attempts++) {
    picks.add(randAt(d, Math.floor(rng() * (n + 1))));
  }
  if (picks.size < MAX_ALTERNATIVES) {
    const stride = Math.max(1, Math.floor((n + 1) / MAX_ALTERNATIVES));
    for (let k = 0; k <= n && picks.size < MAX_ALTERNATIVES; k += stride) {
      picks.add(randAt(d, k));
    }
  }
  return [...picks];
}

// src/util/text.ts
function normaliseWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}

// src/math/normalize/answerText.ts
function normaliseAnswerText(s) {
  return normaliseWhitespace(
    s.replace(/\$\$?/g, "").replace(/\\text\{([^{}]*)\}/g, "$1").replace(/\\mathrm\{([^{}]*)\}/g, "$1").replace(/\\(?:,|;|!| )/g, " ")
  );
}

// src/session/grading/multiValue.ts
function renderVariant(variant, textOf, startMath = false) {
  let math = startMath;
  let out = "";
  for (const segment of variant.segments) {
    if (segment.kind === "literal") {
      out += segment.text;
      math = mathStateAfter(segment.text, math);
    } else {
      out += textOf(segment.valueName, math);
    }
  }
  return out.trim();
}
function renderVariantWith(variant, texts, startMath = false) {
  return renderVariant(
    variant,
    (name, math) => {
      const value = texts[name];
      if (value === void 0) return "";
      return typeof value === "function" ? value(math) : value;
    },
    startMath
  );
}

// src/session/distractors/multiValue.ts
function isDrawable(def) {
  return def.kind === "rand" || def.kind === "pick" || def.kind === "stringPick" || def.kind === "exprPick" || def.kind === "unit" || def.kind === "prefix" || def.kind === "quantityPick";
}
function perturbable(q, answerNames) {
  const byName = new Map(q.vars.map((def) => [def.name, def]));
  const reached = /* @__PURE__ */ new Set();
  const visit = (name) => {
    if (reached.has(name)) return;
    reached.add(name);
    const def = byName.get(name);
    if (!def) return;
    for (const dependency of def.dependencies ?? []) visit(dependency);
  };
  for (const name of answerNames) visit(name);
  return q.vars.filter((def) => reached.has(def.name) && isDrawable(def));
}
function slotText(canonical, slot) {
  return (math) => fmtQuantity(canonical, slot.policy, { math });
}
function gridCandidates(slot) {
  const compound = slot.policy.components !== void 0 && slot.policy.components.length > 0;
  const layout2 = compound ? null : resolveLayout(slot.canonical, slot.policy);
  const scale = compound ? 1 : layout2.display.scale;
  const offset = compound ? 0 : layout2.display.unit.offset ?? 0;
  const shown = compound ? slot.canonical : displayValue(slot.canonical, slot.policy);
  const precision = slot.policy.precision;
  const zeroTol = slot.policy.tol / scale;
  const grid = precision ? compound ? compoundStep(slot.policy, precision.kind === "decimals" ? precision.max : 0) : precisionStep(shown, precision, zeroTol, layout2.exponent) : compound ? slot.policy.tol : zeroTol;
  const snap = (x) => Number.isFinite(grid) && grid > 0 ? Math.round(x / grid) * grid : x;
  const raw = [];
  for (const k of [1, 2, 3, 5, 10]) raw.push(shown + k * grid, shown - k * grid);
  for (const r of [0.01, 0.02, 0.05, 0.1, 0.2]) {
    raw.push(snap(shown * (1 + r)), snap(shown * (1 - r)));
  }
  for (const m of [-3, -2, -1, 1, 2, 3]) raw.push(snap(shown * Math.pow(10, m)));
  if (precision?.kind === "sigfigs") {
    raw.push(
      roundSig(shown, Math.max(1, precision.min - 1)),
      truncateSig(shown, precision.min)
    );
  } else if (precision?.kind === "decimals" && !compound) {
    const factor = Math.pow(10, precision.max);
    raw.push(Math.round(shown * factor) / factor, Math.trunc(shown * factor) / factor);
  }
  raw.push(-shown);
  return raw.filter((value) => Number.isFinite(value)).map((value) => value * scale + offset);
}
function vectorDiffers(a, b, tolerances) {
  return a.some(
    (value, index) => Math.abs(value - (b[index] ?? 0)) > (tolerances[index] ?? 0)
  );
}
function buildMultiValueDistractors(q, spec, variant, given, resolved, slots, answerTexts, rng, needed = 3) {
  const warnings = [];
  const conditioned = conditionDistractors(q, resolved);
  warnings.push(...conditioned.warnings);
  const found = [];
  const correctVector = slots.map((slot) => slot.canonical);
  const tolerances = slots.map(
    (slot) => quantityTolerance(slot.canonical, slot.policy).canonicalStep
  );
  const takenTexts = /* @__PURE__ */ new Set([renderVariantWith(variant, answerTexts)]);
  const takenVectors = [correctVector];
  const push = (candidate) => {
    if (found.length >= needed) return;
    if (candidate.fixedText !== void 0) {
      const text2 = candidate.fixedText.trim();
      if (text2 === "" || takenTexts.has(text2)) return;
      takenTexts.add(text2);
      found.push(candidate);
      return;
    }
    if (!candidate.texts || !candidate.vector) return;
    if (takenVectors.some((vector) => !vectorDiffers(vector, candidate.vector, tolerances))) {
      return;
    }
    const text = renderVariantWith(variant, candidate.texts);
    if (takenTexts.has(text)) return;
    takenTexts.add(text);
    takenVectors.push(candidate.vector);
    found.push(candidate);
  };
  const textsFor = (canonicals) => {
    const texts = {};
    slots.forEach((slot, index) => {
      texts[slot.valueName] = slotText(canonicals[index], slot);
    });
    return texts;
  };
  const slotsFor = (givenValues) => {
    try {
      const nextResolved = resolve(q.vars, givenValues);
      return spec.slots.map((slotSpec) => {
        const answer = resolveSlotAnswer(slotSpec, nextResolved.values);
        return {
          valueName: slotSpec.valueName,
          canonical: answer.canonical,
          text: answer.text,
          displayScale: answer.displayScale,
          policy: answer.policy,
          numericValues: answer.numericValues
        };
      });
    } catch {
      return null;
    }
  };
  if (spec.distractorStrategy === "author") {
    for (const block of q.distractorBlocks) {
      if (found.length >= needed) break;
      const text = fillConditionedDistractor(
        block.trim(),
        resolved,
        conditioned,
        q.literalSections.has(SECTIONS.DISTRACTORS),
        answerTexts
      ).trim();
      if (text === "") continue;
      push({ fixedText: text, note: "author-supplied", source: "author" });
    }
  } else if (spec.distractorStrategy === "one-value") {
    for (const [index, slot] of slots.entries()) {
      if (found.length >= needed) break;
      for (const candidate of shuffleSeeded(gridCandidates(slot), rng)) {
        if (found.length >= needed) break;
        const canonicals = correctVector.slice();
        canonicals[index] = candidate;
        push({
          texts: textsFor(canonicals),
          vector: canonicals,
          note: describe([slot.valueName], { [slot.valueName]: candidate }),
          source: "one-value"
        });
      }
    }
  } else {
    const pool = perturbable(q, slots.map((slot) => slot.valueName));
    for (const def of shuffleSeeded([...pool], rng)) {
      if (found.length >= needed) break;
      const candidates = shuffleSeeded(drawableAlternatives(def, rng), rng);
      for (const value of candidates) {
        if (found.length >= needed) break;
        if (value === given[def.name]) continue;
        const next = slotsFor({ ...given, [def.name]: value });
        if (!next) continue;
        const vector = next.map((slot) => slot.canonical);
        if (!vectorDiffers(vector, correctVector, tolerances)) continue;
        const texts = {};
        next.forEach((slot) => texts[slot.valueName] = slotText(slot.canonical, slot));
        push({
          texts,
          vector,
          note: describe([def.name], { ...resolved.values, [def.name]: value }),
          source: "variable"
        });
      }
    }
  }
  if (found.length < needed) {
    for (const block of q.distractorBlocks) {
      if (found.length >= needed) break;
      const text = fillConditionedDistractor(
        block.trim(),
        resolved,
        conditioned,
        q.literalSections.has(SECTIONS.DISTRACTORS),
        answerTexts
      ).trim();
      if (text === "") continue;
      push({ fixedText: text, note: "author-supplied", source: "author" });
    }
  }
  if (found.length < needed) {
    for (const [index, slot] of slots.entries()) {
      if (found.length >= needed) break;
      for (const candidate of shuffleSeeded(gridCandidates(slot), rng)) {
        if (found.length >= needed) break;
        const canonicals = correctVector.slice();
        canonicals[index] = candidate;
        push({
          texts: textsFor(canonicals),
          vector: canonicals,
          note: describe([slot.valueName], { [slot.valueName]: candidate }),
          source: "one-value"
        });
      }
    }
  }
  if (found.length < needed) {
    warnings.push({
      section: "distractors",
      message: `only ${found.length} of ${needed} required distractors produced \u2014 MCQ will show fewer choices or fall back to typed mode`
    });
  }
  return { distractors: found, warnings };
}

// src/session/build/multiValue.ts
function buildMultiValueQuestion(q, drawsRng, optionsRng, variantRng, id, needed = 3) {
  const spec = q.answerSpec;
  if (!spec) throw new Error("buildMultiValueQuestion requires an answerSpec");
  if (spec.variants.length === 0) throw new Error("rv-answer: this note has no answer variants");
  const randomDefs = q.vars.filter((d) => !d.fixed && d.kind !== "display");
  let given = {};
  let resolved = { values: {}, sources: {}, displaySources: {} };
  let slots;
  let lastError;
  for (let tries = 0; tries < 50 && slots === void 0; tries++) {
    given = drawAll(randomDefs, q.links, drawsRng);
    try {
      const candidate = resolve(q.vars, given);
      const resolvedSlots = spec.slots.map((slotSpec) => {
        const answer2 = resolveSlotAnswer(slotSpec, candidate.values);
        return {
          valueName: slotSpec.valueName,
          canonical: answer2.canonical,
          text: answer2.text,
          displayScale: answer2.displayScale,
          policy: answer2.policy,
          numericValues: answer2.numericValues
        };
      });
      resolved = candidate;
      slots = resolvedSlots;
    } catch (e) {
      slots = void 0;
      lastError = e instanceof Error ? e : new Error(String(e));
    }
  }
  if (slots === void 0) {
    const detail = lastError?.message ? ` \u2014 ${lastError.message}` : "";
    throw new Error(
      `the answer is not a finite quantity set for the generated values${detail}`
    );
  }
  const texts = {};
  for (const slot of slots) {
    texts[slot.valueName] = (math) => fmtQuantity(slot.canonical, slot.policy, { math });
  }
  const stemIndex = Math.floor(optionsRng() * q.variants.length);
  const text = fillPlaceholders(
    q.variants[stemIndex] ?? "",
    resolved.values,
    resolved.sources,
    resolved.displaySources,
    {
      formatted: texts,
      literal: q.literalSections.has(SECTIONS.QUESTIONS)
    }
  );
  const variantIndex = Math.min(
    spec.variants.length - 1,
    Math.floor(variantRng() * spec.variants.length)
  );
  const chosen = spec.variants[variantIndex];
  const answersLiteral = q.literalSections.has(SECTIONS.ANSWERS);
  const correctText = answersLiteral ? chosen.raw : renderVariantWith(chosen, texts);
  const { distractors, warnings } = buildMultiValueDistractors(
    q,
    spec,
    chosen,
    given,
    resolved,
    slots,
    texts,
    optionsRng,
    needed
  );
  const names = q.vars.map((d) => d.name);
  const choices = shuffleSeeded(
    [
      { text: correctText, correct: true, note: describe(names, resolved.values) },
      ...distractors.map((distractor) => ({
        text: distractor.fixedText ?? renderVariantWith(chosen, distractor.texts ?? {}),
        correct: false,
        note: distractor.note
      }))
    ],
    optionsRng
  );
  const vector = slots.map((slot) => slot.canonical);
  const variants = spec.variants.map((variant, index) => ({
    index,
    text: answersLiteral ? variant.raw : renderVariantWith(variant, texts),
    segments: variant.segments,
    vector
  }));
  const answer = {
    variants,
    correctVariantIndex: variantIndex,
    correctText,
    slots,
    vector
  };
  const explanation = q.explanation ? fillPlaceholders(q.explanation, resolved.values, resolved.sources, resolved.displaySources, {
    formatted: texts,
    literal: q.literalSections.has(SECTIONS.EXPLANATIONS)
  }) : void 0;
  return {
    q,
    id,
    text,
    variantIndex: stemIndex,
    values: resolved.values,
    sources: resolved.sources,
    choices,
    correctText,
    correctNumbers: vector,
    multiValue: answer,
    acceptedAnswers: variants.map((variant) => variant.text),
    explanation,
    buildWarnings: warnings
  };
}

// src/session/distractors/numeric.ts
function isDrawable2(def) {
  return def.kind === "rand" || def.kind === "pick" || def.kind === "stringPick" || def.kind === "exprPick" || def.kind === "unit" || def.kind === "prefix" || def.kind === "quantityPick";
}
function dependentDrawables(q, answerNames) {
  const byName = new Map(q.vars.map((def) => [def.name, def]));
  const reached = /* @__PURE__ */ new Set();
  const visit = (name) => {
    if (reached.has(name)) return;
    reached.add(name);
    const def = byName.get(name);
    if (!def) return;
    for (const dependency of def.dependencies ?? []) visit(dependency);
  };
  for (const name of answerNames) visit(name);
  return q.vars.filter((def) => reached.has(def.name) && isDrawable2(def));
}
function combinationCount(q) {
  let count = 1;
  const inGroup = /* @__PURE__ */ new Set();
  for (const group of q.links) {
    const leader = q.vars.find((d) => d.name === linkName(group[0] ?? ""));
    if (!leader) continue;
    const hasDrawable = group.some((member) => {
      const d = q.vars.find((x) => x.name === linkName(member));
      return d !== void 0 && (d.kind === "pick" || d.kind === "rand" || d.kind === "exprPick");
    });
    if (!hasDrawable) continue;
    const c = effectiveCount(leader);
    if (c > 0) count *= c;
    for (const member of group) inGroup.add(linkName(member));
  }
  for (const d of q.vars) {
    if (inGroup.has(d.name)) continue;
    if (d.kind === "pick" || d.kind === "rand" || d.kind === "exprPick") {
      const c = effectiveCount(d);
      if (c > 0) count *= c;
    }
  }
  return count;
}
function authorDistractorValue(block, resolved) {
  const refs = extractPlaceholders(block);
  const firstVal2 = refs.find((r) => r.kind === "val");
  if (firstVal2) {
    const v = resolved.values[firstVal2.name];
    if (typeof v === "number" && Number.isFinite(v)) return v;
  }
  const expression = refs.find((r) => r.kind === "expression");
  if (expression) {
    const source = resolved.sources[expression.name];
    if (typeof source === "number" && Number.isFinite(source)) return source;
    if (typeof source === "string") {
      const value = evaluateExpression(source, resolved.values, expression.args);
      if (value !== null) return value;
    }
  }
  const numMatch = /\b(\d+(?:\.\d+)?)\b/.exec(block);
  if (numMatch) {
    const n = Number(numMatch[1]);
    if (Number.isFinite(n)) return n;
  }
  return null;
}
function deviationFrom(base, taken, rng, maxAttempts = 20) {
  const isZero = Math.abs(base) < 1e-9;
  for (let i = 0; i < maxAttempts; i++) {
    const r = rng() * 0.1;
    if (r <= 0) continue;
    const sign = rng() < 0.5 ? -1 : 1;
    const candidate = isZero ? round(sign * r) : round(base + sign * Math.abs(base) * r);
    if (!Number.isFinite(candidate)) continue;
    if (Math.abs(candidate - base) <= TOLERANCE) continue;
    if (taken.some((t) => Math.abs(t - candidate) <= TOLERANCE || fmt(t) === fmt(candidate))) continue;
    return candidate;
  }
  return null;
}
function buildNumericDistractors(q, given, resolved, correctNumbers, rng, needed = 3) {
  const pool = dependentDrawables(q, q.answerValNames);
  const taken = [...correctNumbers];
  const found = [];
  const warnings = [];
  const conditioned = conditionDistractors(q, resolved);
  warnings.push(...conditioned.warnings);
  const conditionedResolved = { ...resolved, values: conditioned.values };
  const pushWarning = (message) => {
    warnings.push({ section: "distractors", message });
  };
  const tryAdd = (override, changed) => {
    if (found.length >= needed) return;
    try {
      const candidate = resolve(q.vars, { ...given, ...override });
      const v = computeAnswer(q, candidate.values);
      if (!Number.isFinite(v)) return;
      if (taken.some((t) => Math.abs(t - v) <= TOLERANCE || fmt(t) === fmt(v))) return;
      taken.push(v);
      found.push({ value: v, note: describe(changed, candidate.values), source: "pick-family" });
    } catch {
      return;
    }
  };
  const tryAddRaw = (value, note, source) => {
    if (found.length >= needed) return;
    if (!Number.isFinite(value)) return;
    if (taken.some((t) => Math.abs(t - value) <= TOLERANCE || fmt(t) === fmt(value))) return;
    taken.push(value);
    found.push({ value, note, source });
  };
  const groupOf = /* @__PURE__ */ new Map();
  for (const g of q.links) for (const member of g) groupOf.set(linkName(member), g);
  const inGroup = new Set(groupOf.keys());
  const combos = combinationCount(q);
  const pickFamilyBaseline = found.length;
  outer: for (const group of q.links) {
    const leader = q.vars.find((d) => d.name === linkName(group[0] ?? ""));
    if (!leader) continue;
    const count = effectiveCount(leader);
    if (count < 2) continue;
    const members = group.map((member) => ({
      def: q.vars.find((d) => d.name === linkName(member)),
      flip: isFlipped(member)
    })).filter((m) => !!m.def && pool.includes(m.def));
    if (members.length < 2) continue;
    const anyRand = members.find((m) => m.def.kind === "rand")?.def;
    let max_offset = 0;
    let gap = 1;
    if (anyRand) {
      const k = anyRand.max_index !== void 0 ? anyRand.max_index : count;
      const sample = buildMaxIndexSample(anyRand.first, anyRand.last, anyRand.step, k);
      max_offset = sample.max_offset;
      gap = sample.gap;
    }
    const offsets = max_offset + 1 <= MAX_ALTERNATIVES ? Array.from({ length: max_offset + 1 }, (_, i) => i) : sampleIndices(max_offset + 1, rng, MAX_ALTERNATIVES);
    const indices = count <= MAX_ALTERNATIVES ? Array.from({ length: count }, (_, i) => i) : sampleIndices(count, rng, MAX_ALTERNATIVES);
    let attempts = 0;
    step: for (const offset of offsets) {
      for (const idx of indices) {
        if (found.length >= needed) break outer;
        if (++attempts > MAX_ALTERNATIVES * 4) break step;
        const override = {};
        let changed = false;
        for (const m of members) {
          const def = m.def;
          const memberIdx = m.flip ? count - 1 - idx : idx;
          let newVal;
          if (def.kind === "rand") newVal = randAt(def, offset + memberIdx * gap);
          else if (def.kind === "pick" || def.kind === "stringPick") newVal = def.values[memberIdx] ?? 0;
          else if (def.kind === "exprPick") newVal = memberIdx;
          else continue;
          override[def.name] = newVal;
          if (given[def.name] !== newVal) changed = true;
        }
        if (!changed) continue;
        tryAdd(override, group.map(linkName));
      }
    }
  }
  const singles = shuffleSeeded(
    pool.filter((d) => !inGroup.has(d.name) && d.kind !== "stringPick").flatMap(
      (d) => inRange(d, rng).filter((v) => v !== given[d.name]).map((v) => ({ d, v }))
    ),
    rng
  );
  for (const { d, v } of singles) {
    if (found.length >= needed) break;
    tryAdd({ [d.name]: v }, [d.name]);
  }
  for (let tries = 0; tries < 300 && found.length < needed && pool.length > 1; tries++) {
    const subset = shuffleSeeded(pool, rng).slice(0, 2 + Math.floor(rng() * (pool.length - 1)));
    const expanded = new Set(subset.map((d) => d.name));
    for (const d of subset) {
      const g = groupOf.get(d.name);
      if (g) for (const member of g) expanded.add(linkName(member));
    }
    const override = {};
    for (const n of expanded) {
      const d = q.vars.find((x) => x.name === n);
      if (!d) continue;
      if (d.kind === "pick" || d.kind === "stringPick") {
        const vals = d.values ?? [];
        if (vals.length < 2) continue;
        const cur = given[n];
        let next = vals[Math.floor(rng() * vals.length)] ?? 0;
        let guard = 0;
        while (next === cur && guard++ < 5) next = vals[Math.floor(rng() * vals.length)] ?? 0;
        override[n] = next;
      } else if (d.kind === "exprPick") {
        const vals = d.values ?? [];
        if (vals.length < 2) continue;
        let next = Math.floor(rng() * vals.length);
        let guard = 0;
        while (next === given[n] && guard++ < 5) next = Math.floor(rng() * vals.length);
        override[n] = next;
      } else if (d.kind === "fixed" || d.kind === "expr") {
        const opts = inRange(d, rng).filter((v) => v !== given[n]);
        if (opts.length === 0) continue;
        override[n] = opts[Math.floor(rng() * opts.length)] ?? 0;
      }
    }
    tryAdd(override, [...expanded]);
  }
  const pickFamilyFound = found.length - pickFamilyBaseline;
  const authorBaseline = found.length;
  if (found.length < needed && q.distractorBlocks.length > 0) {
    for (const block of q.distractorBlocks) {
      if (found.length >= needed) break;
      const filled = fillConditionedDistractor(
        block,
        resolved,
        conditioned,
        q.literalSections.has(SECTIONS.DISTRACTORS)
      );
      const v = authorDistractorValue(filled, conditionedResolved);
      if (v === null) continue;
      tryAddRaw(v, "author-supplied", "author");
    }
  }
  const authorFound = found.length - authorBaseline;
  const deviationBaseline = found.length;
  if (found.length < needed) {
    for (const base of correctNumbers) {
      if (found.length >= needed) break;
      const d = deviationFrom(base, taken, rng);
      if (d !== null) tryAddRaw(d, "\u2014 \xB1X% deviation", "deviation");
    }
    if (found.length < needed && correctNumbers.length === 1) {
      while (found.length < needed) {
        const d = deviationFrom(correctNumbers[0], taken, rng, 50);
        if (d === null) break;
        tryAddRaw(d, "\u2014 \xB1X% deviation", "deviation");
      }
    }
  }
  const deviationFound = found.length - deviationBaseline;
  if (pickFamilyFound === 0) {
    pushWarning(`rv-def has ${combos} combination(s) \u2014 no pick-family distractors produced`);
    if (authorFound > 0 && deviationFound === 0) pushWarning(`using author-supplied ## DISTRACTORS to fill`);
    else if (deviationFound > 0) pushWarning(`using \xB110% deviation to fill ${deviationFound} remaining`);
  } else if (pickFamilyFound < needed) {
    if (authorFound > 0 && deviationFound === 0) {
      pushWarning(`pick-family produced ${pickFamilyFound} \u2014 using author-supplied ## DISTRACTORS to fill`);
    } else if (authorFound === 0 && deviationFound > 0) {
      pushWarning(`pick-family produced ${pickFamilyFound}, no ## DISTRACTORS \u2014 using \xB110% deviation for remaining`);
    } else if (authorFound > 0 && deviationFound > 0) {
      pushWarning(`pick-family: ${pickFamilyFound}, author: ${authorFound} \u2014 using \xB110% deviation for ${deviationFound} remaining`);
    }
  }
  const total = pickFamilyFound + authorFound + deviationFound;
  if (total < needed) {
    pushWarning(`only ${total} of ${needed} required distractors produced \u2014 MCQ will show fewer choices or fall back to typed mode`);
  }
  return { distractors: found, warnings };
}

// src/session/build/numeric.ts
function buildNumericQuestion(q, drawsRng, optionsRng, id, needed = 3) {
  const randomDefs = q.vars.filter((d) => !d.fixed && d.kind !== "display");
  let given = {};
  let resolved = { values: {}, sources: {}, displaySources: {} };
  let correct = NaN;
  let lastError;
  for (let tries = 0; tries < 50 && !Number.isFinite(correct); tries++) {
    given = drawAll(randomDefs, q.links, drawsRng);
    try {
      resolved = resolve(q.vars, given);
      correct = computeAnswer(q, resolved.values);
    } catch (e) {
      correct = NaN;
      lastError = e instanceof Error ? e : new Error(String(e));
    }
  }
  if (!Number.isFinite(correct)) {
    const detail = lastError?.message ? ` \u2014 ${lastError.message}` : "";
    throw new Error(`the answer is not a finite number for the generated values${detail}`);
  }
  const correctNumbers = [];
  for (const name of q.answerValNames) {
    const v = resolved.values[name];
    if (typeof v === "number" && Number.isFinite(v)) correctNumbers.push(v);
  }
  if (correctNumbers.length === 0) correctNumbers.push(correct);
  const literalDistractors = q.literalSections.has(SECTIONS.DISTRACTORS) && q.distractorBlocks.length > 0;
  const { distractors, warnings: distractorWarnings } = literalDistractors ? { distractors: [], warnings: [] } : buildNumericDistractors(q, given, resolved, correctNumbers, optionsRng, needed);
  const fill = (s, section) => fillPlaceholders(s, resolved.values, resolved.sources, resolved.displaySources, {
    literal: q.literalSections.has(section)
  });
  const variantIndex = Math.floor(optionsRng() * q.variants.length);
  const text = fill(q.variants[variantIndex] ?? "", SECTIONS.QUESTIONS);
  const form = q.numericAnswerBlocks?.[0] ?? q.answerBlocks[0];
  const correctText = form !== void 0 ? fill(form, SECTIONS.ANSWERS) : fmt(correct);
  const acceptedAnswers = q.answerBlocks.map((block) => normaliseAnswerText(fill(block, SECTIONS.ANSWERS))).filter((block) => block !== "");
  const explanation = q.explanation ? fill(q.explanation, SECTIONS.EXPLANATIONS) : void 0;
  const answersLiteral = q.literalSections.has(SECTIONS.ANSWERS);
  const names = q.vars.map((d) => d.name);
  const choices = shuffleSeeded(
    [
      { text: correctText, correct: true, note: describe(names, resolved.values) },
      ...literalDistractors ? q.distractorBlocks.slice(0, Math.max(0, needed)).map((block) => ({
        text: fill(block, SECTIONS.DISTRACTORS),
        correct: false,
        note: ""
      })) : distractors.map((f) => ({
        text: renderNumericChoice(form, resolved, q.answerName, f.value, answersLiteral),
        correct: false,
        note: f.note
      }))
    ],
    optionsRng
  );
  return {
    q,
    id,
    text,
    variantIndex,
    values: resolved.values,
    sources: resolved.sources,
    choices,
    correctText,
    correctNumbers,
    acceptedAnswers,
    explanation,
    buildWarnings: distractorWarnings
  };
}
function renderNumericChoice(template, resolved, answerName, value, literalAnswers) {
  if (literalAnswers || !template || !answerName) return fmt(value);
  const token = new RegExp(
    `<<rv:(?:val|values):${answerName.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}>>`
  );
  if (!token.test(template)) return fmt(value);
  const values = { ...resolved.values, [answerName]: value };
  return fillPlaceholders(
    template,
    values,
    resolved.sources,
    resolved.displaySources
  );
}

// src/session/distractors/quantity.ts
function roundGrid(x, grid) {
  if (!Number.isFinite(grid) || grid <= 0) return x;
  return Math.round(x / grid) * grid;
}
function isDrawable3(def) {
  return def.kind === "rand" || def.kind === "pick" || def.kind === "stringPick" || def.kind === "exprPick" || def.kind === "unit" || def.kind === "prefix" || def.kind === "quantityPick";
}
function perturbable2(q, answerNames) {
  const byName = new Map(q.vars.map((def) => [def.name, def]));
  const reached = /* @__PURE__ */ new Set();
  const visit = (name) => {
    if (reached.has(name)) return;
    reached.add(name);
    const def = byName.get(name);
    if (!def) return;
    for (const dependency of def.dependencies ?? []) visit(dependency);
  };
  for (const name of answerNames) visit(name);
  return q.vars.filter((def) => reached.has(def.name) && isDrawable3(def));
}
function canonicalFor(spec, values) {
  try {
    return resolveAnswer(spec, values).canonical;
  } catch {
    return null;
  }
}
function buildQuantityDistractors(q, given, resolved, answer, rng, needed = 3) {
  const policy = answer.policy;
  const warnings = [];
  const conditioned = conditionDistractors(q, resolved);
  warnings.push(...conditioned.warnings);
  const found = [];
  const correctKey = displayKey(answer.canonical, policy);
  const takenKeys = /* @__PURE__ */ new Set([correctKey]);
  const takenValues = [answer.canonical];
  const tolerance = quantityTolerance(answer.canonical, policy);
  const push = (candidate) => {
    if (found.length >= needed) return;
    if (candidate.canonical !== void 0) {
      if (takenValues.some(
        (t) => Math.abs(t - candidate.canonical) <= tolerance.canonicalStep
      )) {
        return;
      }
      const key = displayKey(candidate.canonical, policy);
      if (takenKeys.has(key)) return;
      takenKeys.add(key);
      takenValues.push(candidate.canonical);
    } else if (candidate.text !== void 0) {
      if (takenKeys.has(candidate.text)) return;
      takenKeys.add(candidate.text);
    } else return;
    found.push(candidate);
  };
  const specs = q.answerSpec;
  if (specs) {
    const pool = perturbable2(q, q.answerValNames);
    for (const def of shuffleSeeded([...pool], rng)) {
      if (found.length >= needed) break;
      for (const alt of shuffleSeeded(drawableAlternatives(def, rng), rng)) {
        if (found.length >= needed) break;
        if (alt === given[def.name]) continue;
        try {
          const candidate = resolve(q.vars, { ...given, [def.name]: alt });
          const canonical = canonicalFor(specs, candidate.values);
          if (canonical === null) continue;
          push({
            canonical,
            note: describe([def.name], candidate.values),
            source: "pick-family"
          });
        } catch {
        }
      }
    }
  }
  const pickFamilyCount = found.length;
  for (const block of q.distractorBlocks) {
    if (found.length >= needed) break;
    const text = fillConditionedDistractor(
      block.trim(),
      resolved,
      conditioned,
      q.literalSections.has(SECTIONS.DISTRACTORS),
      {
        [policy.valueName]: (math) => fmtQuantity(answer.canonical, policy, { math })
      }
    ).trim();
    if (text === "") continue;
    const parsed = parseQuantityInput(text, policy);
    if (parsed !== null) {
      const scale2 = parsed.unit === null ? answer.displayScale : parsed.unit.scale;
      push({
        canonical: parsed.magnitude * scale2,
        note: "author-supplied",
        source: "author"
      });
      continue;
    }
    push({ text, note: "author-supplied (unparsed text)", source: "author" });
    warnings.push({
      section: "distractors",
      message: `## DISTRACTORS block "${text}" is not a parseable quantity \u2014 kept as literal text`
    });
  }
  const authorCount = found.length - pickFamilyCount;
  const compound = policy.components !== void 0 && policy.components.length > 0;
  const layout2 = compound ? null : resolveLayout(answer.canonical, policy);
  const scale = compound ? 1 : layout2.display.scale;
  const offset = compound ? 0 : layout2.display.unit.offset ?? 0;
  const shown = compound ? answer.canonical : displayValue(answer.canonical, policy);
  const zeroTol = policy.tol / scale;
  const precision = policy.precision;
  const grid = precision ? compound ? compoundStep(policy, precision.kind === "decimals" ? precision.max : 0) : precisionStep(shown, precision, zeroTol, layout2.exponent) : compound ? policy.tol : zeroTol;
  if (found.length < needed) {
    const raw = [];
    for (const k of [1, 2, 3, 5, 10]) raw.push(shown + k * grid, shown - k * grid);
    for (const r of [0.01, 0.02, 0.05, 0.1, 0.2]) {
      raw.push(roundGrid(shown * (1 + r), grid), roundGrid(shown * (1 - r), grid));
    }
    for (const m of [-3, -2, -1, 1, 2, 3]) raw.push(roundGrid(shown * Math.pow(10, m), grid));
    if (precision?.kind === "sigfigs") {
      raw.push(
        roundSig(shown, Math.max(1, precision.min - 1)),
        truncateSig(shown, precision.min)
      );
    } else if (precision?.kind === "decimals" && !compound) {
      const factor = Math.pow(10, precision.max);
      raw.push(Math.round(shown * factor) / factor, Math.trunc(shown * factor) / factor);
    }
    raw.push(-shown);
    for (const value of shuffleSeeded(raw, rng)) {
      if (found.length >= needed) break;
      if (!Number.isFinite(value)) continue;
      push({
        canonical: value * scale + offset,
        note: "\u2014 grid deviation",
        source: "grid"
      });
    }
  }
  if (found.length < needed) {
    warnings.push({
      section: "distractors",
      message: `only ${found.length} of ${needed} required distractors produced \u2014 MCQ will show fewer choices or fall back to typed mode`
    });
  }
  if (authorCount > 0 && pickFamilyCount === 0) {
    warnings.push({
      section: "distractors",
      message: "using author-supplied ## DISTRACTORS \u2014 rv-def produced no usable quantity distractors"
    });
  }
  return { distractors: found, warnings };
}
function distractorText(distractor, policy) {
  if (distractor.canonical !== void 0) return fmtQuantity(distractor.canonical, policy);
  return distractor.text ?? "";
}

// src/session/build/quantity.ts
function buildQuantityQuestion(q, drawsRng, optionsRng, variantRng, id, needed = 3) {
  const spec = q.answerSpec;
  if (!spec) throw new Error("buildQuantityQuestion requires an answerSpec");
  const slot = spec.slots[0];
  if (!slot) throw new Error("rv-answer has no value binding");
  const randomDefs = q.vars.filter((d) => !d.fixed && d.kind !== "display");
  let given = {};
  let resolved = { values: {}, sources: {}, displaySources: {} };
  let answer;
  let lastError;
  for (let tries = 0; tries < 50 && answer === void 0; tries++) {
    given = drawAll(randomDefs, q.links, drawsRng);
    try {
      resolved = resolve(q.vars, given);
      answer = resolveAnswer(spec, resolved.values);
    } catch (e) {
      answer = void 0;
      lastError = e instanceof Error ? e : new Error(String(e));
    }
  }
  if (answer === void 0) {
    const detail = lastError?.message ? ` \u2014 ${lastError.message}` : "";
    throw new Error(`the answer is not a finite quantity for the generated values${detail}`);
  }
  const formatted = {
    [slot.valueName]: (math) => fmtQuantity(answer.canonical, answer.policy, { math })
  };
  const fill = (s, section) => fillPlaceholders(s, resolved.values, resolved.sources, resolved.displaySources, {
    formatted,
    literal: q.literalSections.has(section)
  });
  const answersLiteral = q.literalSections.has(SECTIONS.ANSWERS);
  const buildWarnings = [];
  const variantCount = Math.max(1, q.answerBlocks.length);
  const answerVariantIndex = Math.min(
    variantCount - 1,
    Math.floor(variantRng() * variantCount)
  );
  let correctText = answer.text;
  const template = q.answerBlocks[answerVariantIndex] ?? q.answerBlocks[0];
  if (template !== void 0 && answersLiteral) {
    if (template.trim() !== "") correctText = template;
  } else if (template !== void 0) {
    const hasBound = extractPlaceholders(template).some(
      (ref) => ref.kind === "val" && ref.name === slot.valueName
    );
    if (hasBound) {
      correctText = fill(template, SECTIONS.ANSWERS);
    } else if (template.trim() !== "") {
      buildWarnings.push({
        section: "answers",
        message: `## ANSWERS block 1 has no <<rv:val:${slot.valueName}>> \u2014 using the formatted quantity as the correct answer`
      });
    }
  }
  const variantIndex = Math.floor(optionsRng() * q.variants.length);
  const text = fill(q.variants[variantIndex] ?? "", SECTIONS.QUESTIONS);
  const { distractors, warnings } = buildQuantityDistractors(
    q,
    given,
    resolved,
    answer,
    optionsRng,
    needed
  );
  const names = q.vars.map((d) => d.name);
  const choices = shuffleSeeded(
    [
      { text: correctText, correct: true, note: describe(names, resolved.values) },
      ...distractors.map((d) => ({
        text: distractorText(d, answer.policy),
        correct: false,
        note: d.note
      }))
    ],
    optionsRng
  );
  const explanation = q.explanation ? fill(q.explanation, SECTIONS.EXPLANATIONS) : void 0;
  return {
    q,
    id,
    text,
    variantIndex,
    values: resolved.values,
    sources: resolved.sources,
    choices,
    correctText,
    correctNumbers: [answer.canonical],
    answer,
    acceptedAnswers: q.answerBlocks.map((block) => fill(block, SECTIONS.ANSWERS)).filter((text2) => text2 !== ""),
    explanation,
    buildWarnings: [...warnings, ...buildWarnings]
  };
}

// src/session/build/text.ts
function buildTextQuestion(q, drawsRng, optionsRng, id, needed = 3) {
  let resolved = { values: {}, sources: {}, displaySources: {} };
  if (q.vars.length > 0) {
    const randomDefs = q.vars.filter((d) => !d.fixed && d.kind !== "display");
    let ok = false;
    for (let tries = 0; tries < 50 && !ok; tries++) {
      const given = drawAll(randomDefs, q.links, drawsRng);
      try {
        resolved = resolve(q.vars, given);
        ok = true;
      } catch {
      }
    }
    if (!ok) {
      throw new Error("could not resolve variables for this draw \u2014 try rescanning");
    }
  }
  const fill = (s, section) => fillPlaceholders(s, resolved.values, resolved.sources, resolved.displaySources, {
    literal: q.literalSections.has(section)
  });
  const variantIndex = Math.floor(optionsRng() * q.variants.length);
  const text = fill(q.variants[variantIndex] ?? "", SECTIONS.QUESTIONS);
  const correctIndex = Math.floor(optionsRng() * q.answerBlocks.length);
  const correctBlock = q.answerBlocks[correctIndex] ?? "";
  const correctText = fill(correctBlock, SECTIONS.ANSWERS);
  const acceptedAnswers = q.answerBlocks.map(
    (b) => normaliseAnswerText(fill(b, SECTIONS.ANSWERS))
  );
  const picked = shuffleSeeded(q.distractorBlocks, optionsRng).slice(
    0,
    Math.max(0, needed)
  );
  const choices = shuffleSeeded(
    [
      { text: correctText, correct: true, note: "" },
      ...picked.map((b) => ({
        text: fill(b, SECTIONS.DISTRACTORS),
        correct: false,
        note: ""
      }))
    ],
    optionsRng
  );
  const explanation = q.explanation ? fill(q.explanation, SECTIONS.EXPLANATIONS) : void 0;
  return {
    q,
    id,
    text,
    variantIndex,
    values: resolved.values,
    sources: resolved.sources,
    choices,
    correctText,
    acceptedAnswers,
    explanation
  };
}

// src/session/build/index.ts
function buildQuestion(q, drawsRng, optionsRng, variantRng, id, choiceCount = DEFAULT_SESSION_CONFIG.choiceCount) {
  const needed = clampChoiceCount(choiceCount) - 1;
  if (q.answerSpec?.kind === "prose") {
    return buildMultiValueQuestion(q, drawsRng, optionsRng, variantRng, id, needed);
  }
  if (q.answerSpec) {
    return buildQuantityQuestion(q, drawsRng, optionsRng, variantRng, id, needed);
  }
  if (q.answerMode === "numeric") {
    return buildNumericQuestion(q, drawsRng, optionsRng, id, needed);
  }
  return buildTextQuestion(q, drawsRng, optionsRng, id, needed);
}

// src/session/assemble.ts
function trimQuestions(pool, config, trimRng) {
  if (config.count === "all" || config.count >= pool.length) return pool.slice();
  if (config.trim === "seq") return pool.slice(0, config.count);
  const chosen = shuffleSeeded(pool, trimRng).slice(0, config.count);
  const chosenSet = new Set(chosen.map((q) => q.path));
  return pool.filter((q) => chosenSet.has(q.path));
}
function planSession(questions, config = DEFAULT_SESSION_CONFIG, reviewDir = "review") {
  let seedInput = config.seed;
  if (seedInput === 0) {
    seedInput = generateRandomSeedInput();
  }
  const relativePaths = questions.map(
    (q) => relativeToReview(q.path, reviewDir) ?? q.path
  );
  const sessionSeed = deriveSessionSeed(seedInput, config, relativePaths);
  const trimRng = mulberry32(deriveStreamSeed(sessionSeed, "trim"));
  const orderRng = mulberry32(deriveStreamSeed(sessionSeed, "order"));
  const trimmed = trimQuestions(questions, config, trimRng);
  const frozenPool = trimmed.map((q) => q.path);
  const frozenIndex = new Map(frozenPool.map((path2, index) => [path2, index]));
  const ordered = orderPool(trimmed, config.order, orderRng);
  const planned = [];
  const errors = [];
  for (const q of ordered) {
    const frozenIdx = frozenIndex.get(q.path);
    if (frozenIdx === void 0) {
      errors.push(`${q.title}: not present in the frozen pool`);
      continue;
    }
    planned.push({ question: q, frozenIndex: frozenIdx });
  }
  return {
    sessionSeed,
    effectiveSeedInput: seedInput,
    frozenPool,
    initialOrder: planned.map((entry) => entry.frozenIndex),
    planned,
    choiceCount: config.choiceCount,
    errors
  };
}
function buildPlannedQuestion(plan, entry) {
  const q = entry.question;
  const drawsRng = mulberry32(deriveStreamSeed(plan.sessionSeed, "draws", q.path));
  const optionsRng = mulberry32(deriveStreamSeed(plan.sessionSeed, "options", q.path));
  const variantRng = mulberry32(deriveStreamSeed(plan.sessionSeed, "variant", q.path));
  return buildQuestion(
    q,
    drawsRng,
    optionsRng,
    variantRng,
    entry.frozenIndex,
    plan.choiceCount
  );
}
function buildSession(questions, config = DEFAULT_SESSION_CONFIG, reviewDir = "review") {
  const plan = planSession(questions, config, reviewDir);
  const items = [];
  const errors = [...plan.errors];
  const initialOrder = [];
  for (const entry of plan.planned) {
    try {
      items.push(buildPlannedQuestion(plan, entry));
      initialOrder.push(entry.frozenIndex);
    } catch (e) {
      errors.push(`${entry.question.title}: ${e.message}`);
    }
  }
  return {
    items,
    errors,
    sessionSeed: plan.sessionSeed,
    effectiveSeedInput: plan.effectiveSeedInput,
    frozenPool: plan.frozenPool,
    initialOrder
  };
}

// openCodeScripts/validator/validate.ts
var UsageError = class extends Error {
};
function usage() {
  return [
    "Usage:",
    "  active-review-validate [options] <file-or-directory>...",
    "  active-review-validate --stdin --path review/draft.md",
    "",
    "Options:",
    "  --root <dir>          review root (default: review)",
    "  --seeds <n>           deterministic session seeds to test (default: 8)",
    "  --draws <n>           draws checked per seed (default: 50; 0 disables)",
    "  --choice-count <n>    MCQ choice count (default: 4)",
    "  --samples <n>         successful seed samples to include (default: 1)",
    "  --stdin               read one note from stdin",
    "  --path <path>         virtual path for --stdin",
    "  --json                machine-readable JSON output",
    "  --strict-warnings     exit non-zero when warnings are present",
    "  -h, --help            show this help"
  ].join("\n");
}
function positiveInt(raw, name, minimum = 1) {
  const value = Number(raw);
  if (!Number.isInteger(value) || value < minimum) {
    throw new UsageError(`${name} must be an integer >= ${minimum}`);
  }
  return value;
}
function parseArgs(argv) {
  const options = {
    root: "review",
    seeds: 8,
    draws: 50,
    choiceCount: 4,
    samples: 1,
    json: false,
    strictWarnings: false,
    stdin: false,
    virtualPath: "review/draft.md",
    targets: []
  };
  const takeValue = (arg, index) => {
    const eq = arg.indexOf("=");
    if (eq >= 0) return [arg.slice(eq + 1), index];
    const next = argv[index + 1];
    if (next === void 0) throw new UsageError(`${arg} needs a value`);
    return [next, index + 1];
  };
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === "-h" || arg === "--help") {
      console.log(usage());
      import_node_process.default.exit(0);
    } else if (arg === "--json") {
      options.json = true;
    } else if (arg === "--strict-warnings") {
      options.strictWarnings = true;
    } else if (arg === "--stdin") {
      options.stdin = true;
    } else if (arg === "--root" || arg.startsWith("--root=")) {
      [options.root, index] = takeValue(arg, index);
    } else if (arg === "--seeds" || arg.startsWith("--seeds=")) {
      const [value, next] = takeValue(arg, index);
      options.seeds = positiveInt(value, "--seeds");
      index = next;
    } else if (arg === "--draws" || arg.startsWith("--draws=")) {
      const [value, next] = takeValue(arg, index);
      options.draws = positiveInt(value, "--draws", 0);
      index = next;
    } else if (arg === "--choice-count" || arg.startsWith("--choice-count=")) {
      const [value, next] = takeValue(arg, index);
      options.choiceCount = positiveInt(value, "--choice-count", 2);
      index = next;
    } else if (arg === "--samples" || arg.startsWith("--samples=")) {
      const [value, next] = takeValue(arg, index);
      options.samples = positiveInt(value, "--samples", 0);
      index = next;
    } else if (arg === "--path" || arg.startsWith("--path=")) {
      [options.virtualPath, index] = takeValue(arg, index);
    } else if (arg.startsWith("-")) {
      throw new UsageError(`unknown option: ${arg}`);
    } else {
      options.targets.push(arg);
    }
  }
  if (options.stdin && options.targets.length > 0) {
    throw new UsageError("--stdin cannot be combined with file or directory targets");
  }
  if (!options.stdin && options.targets.length === 0) {
    throw new UsageError("provide at least one file, directory, or --stdin");
  }
  if (options.samples > options.seeds) options.samples = options.seeds;
  return options;
}
function walkMarkdown(target, out) {
  const stat = import_node_fs.default.statSync(target);
  if (stat.isFile()) {
    if (target.toLowerCase().endsWith(".md")) out.push(target);
    return;
  }
  if (!stat.isDirectory()) return;
  for (const entry of import_node_fs.default.readdirSync(target, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = import_node_path.default.join(target, entry.name);
    if (entry.isDirectory()) walkMarkdown(full, out);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) out.push(full);
  }
}
function notePath(file) {
  const absolute = import_node_path.default.resolve(file);
  const relative = import_node_path.default.relative(import_node_process.default.cwd(), absolute);
  const chosen = relative === "" || relative.startsWith("..") ? absolute : relative;
  return chosen.split(import_node_path.default.sep).join("/");
}
function normalizeRoot(root) {
  return root.split(import_node_path.default.sep).join("/").replace(/\/+$/, "") || "review";
}
function issueLabel(reason) {
  if (/\brv-answer\b/i.test(reason)) return "Answers Error";
  if (/\brv-distract\b/i.test(reason)) return "Distractors Error";
  if (/\brv-def\b/i.test(reason) || /definitions block/i.test(reason)) return "Definitions Error";
  if (/unstable draw|for this draw/i.test(reason)) return "Unstable Draw";
  if (/the answer is not a finite|requires an answerSpec|has no answer variants|could not resolve variables|has no value binding/i.test(reason)) {
    return "Answer Build Error";
  }
  if (/missing ["']?## (?:QUESTIONS|ANSWERS|DEFINITIONS)|not a quiz note|inside the session|frontmatter/i.test(reason)) {
    return "Note Structure Error";
  }
  return "General Error";
}
function warningKey(warning) {
  return `${warning.section}\0${warning.message}`;
}
function valuePreview(value) {
  if (typeof value === "number" || typeof value === "string") return value;
  if (typeof value === "object" && value !== null && "canonical" in value) {
    const canonical = value.canonical;
    if (typeof canonical === "number") return `${canonical}`;
  }
  return "[unit]";
}
function definitionReport(question) {
  return question.vars.map((def) => ({
    name: def.name,
    kind: def.kind,
    valueType: def.valueType ?? "number",
    fixed: def.fixed,
    ...def.expr !== void 0 ? { expr: def.expr } : {},
    ...def.values !== void 0 ? { valuesPreview: def.values.slice(0, 8).map(valuePreview) } : {},
    ...def.quantity !== void 0 ? {
      quantity: {
        valueExpr: def.quantity.valueExpr,
        ...def.quantity.fixedValue !== void 0 ? { fixedValue: def.quantity.fixedValue } : {},
        ...def.quantity.prefix !== void 0 ? { prefix: def.quantity.prefix } : {},
        ...def.quantity.unit !== void 0 ? { unit: describeUnit(def.quantity.unit) } : {}
      }
    } : {}
  }));
}
function answerSpecReport(question) {
  const spec = question.answerSpec;
  if (!spec) return null;
  return {
    kind: spec.kind,
    typedMode: spec.typedMode,
    sep: spec.sep,
    variantCount: spec.variants.length,
    slots: spec.slots.map((slot) => ({
      name: slot.valueName,
      unit: describeUnit(slot.unit),
      unitMode: slot.unitMode,
      display: slot.display,
      prefixPolicy: slot.prefixPolicy,
      ...slot.precision?.kind === "sigfigs" ? { minSigfigs: slot.precision.min, maxSigfigs: slot.precision.max } : {},
      unitOptional: slot.unitOptional
    }))
  };
}
function answerPath(question) {
  if (question.answerFormat === "prose") return "multi-value";
  if (question.answerFormat === "quantity") return "quantity";
  if (question.answerMode === "numeric") return "numeric";
  return "text";
}
function checkDraws(question, sessionSeed, draws) {
  const randomDefs = question.vars.filter((def) => !def.fixed && def.kind !== "display");
  if (draws <= 0) return { tested: 0, failed: 0 };
  const tested = randomDefs.length > 0 ? draws : 1;
  const rng = mulberry32(deriveStreamSeed(sessionSeed, "draws", question.path));
  let failed = 0;
  let firstError;
  for (let draw2 = 1; draw2 <= tested; draw2++) {
    try {
      const given = drawAll(randomDefs, question.links, rng);
      const resolved = resolve(question.vars, given);
      if (question.answerSpec?.kind === "prose") {
        for (const slot of question.answerSpec.slots) {
          resolveSlotAnswer(slot, resolved.values);
        }
      } else if (question.answerSpec) {
        resolveAnswer(question.answerSpec, resolved.values);
      } else if (question.answerMode === "numeric") {
        const value = computeAnswer(question, resolved.values);
        if (!Number.isFinite(value)) {
          throw new Error(
            `"${question.answerName}" is not a finite number for this draw`
          );
        }
      }
    } catch (error) {
      failed++;
      if (firstError === void 0) {
        const message = error instanceof Error ? error.message : String(error);
        firstError = `draw ${draw2}: ${message}`;
      }
    }
  }
  return {
    tested,
    failed,
    ...firstError !== void 0 ? { firstError } : {}
  };
}
function buildReport(question, options, reviewRoot) {
  const drawable = question.vars.filter((def) => !def.fixed && def.kind !== "display");
  const seedResults = [];
  const samples = [];
  const warnings = /* @__PURE__ */ new Map();
  for (const warning of question.warnings) warnings.set(warningKey(warning), warning);
  for (let offset = 0; offset < options.seeds; offset++) {
    const seed = offset + 1;
    const config = {
      ...DEFAULT_SESSION_CONFIG,
      seed,
      count: "all",
      trim: "seq",
      order: "source",
      choiceCount: options.choiceCount
    };
    const built = buildSession([question], config, reviewRoot);
    const item = built.items[0];
    const drawCheck = checkDraws(question, built.sessionSeed, options.draws);
    const drawError = drawCheck.failed > 0 ? `unstable draw (${drawCheck.firstError ?? "unknown error"})` : void 0;
    if (built.errors.length > 0 || item === void 0) {
      seedResults.push({
        seed,
        built: false,
        ok: false,
        error: built.errors[0] ?? drawError ?? "the question could not be built",
        draws: drawCheck
      });
      continue;
    }
    for (const warning of item.buildWarnings ?? []) {
      warnings.set(warningKey(warning), warning);
    }
    seedResults.push({
      seed,
      built: true,
      ok: drawCheck.failed === 0,
      ...drawError !== void 0 ? { error: drawError } : {},
      draws: drawCheck
    });
    if (samples.length >= options.samples) continue;
    samples.push({
      seed,
      question: item.text,
      correct: item.correctText,
      choices: item.choices.map((choice) => ({
        text: choice.text,
        correct: choice.correct
      })),
      ...item.explanation !== void 0 ? { explanation: item.explanation } : {},
      ...item.values !== void 0 ? { values: describe(question.vars.map((def) => def.name), item.values) } : {},
      ...item.multiValue !== void 0 ? {
        slots: item.multiValue.slots.map((slot) => ({
          name: slot.valueName,
          text: slot.text
        }))
      } : {},
      warnings: (item.buildWarnings ?? []).map((warning) => ({
        section: warning.section,
        message: warning.message
      }))
    });
  }
  const failed = seedResults.filter((result) => !result.ok);
  const builtCount = seedResults.filter((result) => result.built).length;
  const status = builtCount === 0 ? "skipped" : failed.length > 0 ? "unstable" : "ok";
  const firstError = failed.find((result) => !result.built)?.error ?? failed[0]?.error ?? null;
  return {
    path: question.path,
    title: question.title,
    status,
    error: firstError,
    ...firstError !== null ? { errorType: issueLabel(firstError) } : {},
    category: question.category,
    mode: drawable.length > 0 ? "semi-procedural" : "static",
    answerPath: answerPath(question),
    definitions: definitionReport(question),
    answerSpec: answerSpecReport(question),
    warnings: [...warnings.values()].map((warning) => ({
      section: warning.section,
      message: warning.message
    })),
    seeds: seedResults,
    samples
  };
}
function reportNote(content, virtualPath, options, reviewRoot) {
  try {
    const question = parseQuestionNote(virtualPath, content, reviewRoot);
    if (question === null) {
      return {
        path: virtualPath,
        status: "excluded",
        error: null,
        category: [],
        mode: "static",
        answerPath: "text",
        definitions: [],
        answerSpec: null,
        warnings: [],
        seeds: [],
        samples: []
      };
    }
    return buildReport(question, options, reviewRoot);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      path: virtualPath,
      status: "skipped",
      error: message,
      errorType: issueLabel(message),
      category: [],
      mode: "static",
      answerPath: "text",
      definitions: [],
      answerSpec: null,
      warnings: [],
      seeds: [],
      samples: []
    };
  }
}
function summarize(notes) {
  return {
    files: notes.length,
    ok: notes.filter((note) => note.status === "ok").length,
    unstable: notes.filter((note) => note.status === "unstable").length,
    skipped: notes.filter((note) => note.status === "skipped").length,
    excluded: notes.filter((note) => note.status === "excluded").length,
    withWarnings: notes.filter((note) => note.warnings.length > 0).length
  };
}
function formatWarning(warning) {
  return `## ${warning.section.toUpperCase()}: ${warning.message}`;
}
function printHuman(report) {
  const { summary } = report;
  console.log(
    `Active Review validator \u2014 ${report.seeds} seed(s), ${report.drawsPerSeed} draw(s)/seed, ${report.choiceCount} choices, root "${report.reviewRoot}"`
  );
  console.log(
    `${summary.files} note(s): ${summary.ok} ok, ${summary.unstable} unstable, ${summary.skipped} skipped, ${summary.excluded} excluded, ${summary.withWarnings} with warnings
`
  );
  for (const note of report.notes) {
    const icon = note.status === "ok" ? "OK  " : note.status === "excluded" ? "SKIP" : "FAIL";
    console.log(`${icon} ${note.path}`);
    if (note.status !== "excluded") {
      console.log(`     ${note.mode} \xB7 answer: ${note.answerPath}`);
    }
    if (note.error !== null) {
      console.log(`     ${note.errorType ?? "Error"}: ${note.error}`);
    }
    for (const warning of note.warnings) console.log(`     warning ${formatWarning(warning)}`);
    for (const seed of note.seeds) {
      if (seed.draws === void 0 || seed.draws.failed === 0) continue;
      console.log(
        `     draw check (seed ${seed.seed}): ${seed.draws.failed}/${seed.draws.tested} failed`
      );
    }
    for (const sample of note.samples) {
      console.log(`     sample (seed ${sample.seed}):`);
      console.log(`       Q: ${sample.question.replace(/\n/g, " ")}`);
      console.log(`       A: ${sample.correct}`);
      if (sample.choices.length > 0) {
        const choices = sample.choices.map((choice) => `${choice.correct ? "*" : "-"} ${choice.text}`).join(" | ");
        console.log(`       choices: ${choices}`);
      }
      if (sample.values) console.log(`       values: ${sample.values}`);
    }
    console.log("");
  }
}
function main() {
  let options;
  try {
    options = parseArgs(import_node_process.default.argv.slice(2));
  } catch (error) {
    if (error instanceof UsageError) {
      console.error(`error: ${error.message}
`);
      console.error(usage());
      import_node_process.default.exit(2);
    }
    throw error;
  }
  const reviewRoot = normalizeRoot(options.root);
  const notes = [];
  if (options.stdin) {
    const content = import_node_fs.default.readFileSync(0, "utf8");
    const virtualPath = options.virtualPath.split(import_node_path.default.sep).join("/");
    notes.push(reportNote(content, virtualPath, options, reviewRoot));
  } else {
    const files = [];
    for (const target of options.targets) {
      try {
        walkMarkdown(target, files);
      } catch (error) {
        console.error(`error: cannot read "${target}": ${error.message}`);
        import_node_process.default.exit(2);
      }
    }
    if (files.length === 0) {
      console.error("error: no Markdown files found");
      import_node_process.default.exit(2);
    }
    files.sort();
    for (const file of files) {
      notes.push(reportNote(import_node_fs.default.readFileSync(file, "utf8"), notePath(file), options, reviewRoot));
    }
  }
  const report = {
    tool: "active-review-validator",
    schemaVersion: 1,
    reviewRoot,
    seeds: options.seeds,
    drawsPerSeed: options.draws,
    choiceCount: options.choiceCount,
    summary: summarize(notes),
    notes
  };
  if (options.json) console.log(JSON.stringify(report, null, 2));
  else printHuman(report);
  const failed = report.summary.unstable + report.summary.skipped;
  if (options.strictWarnings && report.summary.withWarnings > 0) import_node_process.default.exit(1);
  if (failed > 0) import_node_process.default.exit(1);
}
main();

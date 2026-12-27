// Safe sandboxed expression evaluator. No eval, no Function, no prototype walking.
import { safeGet } from "./util.js";

const KEYWORDS = { true: true, false: false, null: null, undefined: undefined };

function tokenize(input) {
  const src = String(input == null ? "" : input);
  const tokens = [];
  let i = 0;
  const peek = () => src[i];
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '"' || c === "'") {
      const quote = c;
      i++;
      let s = "";
      while (i < src.length && src[i] !== quote) {
        if (src[i] === "\\") { i++; s += src[i] || ""; }
        else s += src[i];
        i++;
      }
      if (src[i] !== quote) throw new Error("unterminated string");
      i++;
      tokens.push({ t: "str", v: s });
      continue;
    }
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1] || ""))) {
      let n = "";
      while (i < src.length && /[0-9.]/.test(src[i])) n += src[i++];
      tokens.push({ t: "num", v: Number(n) });
      continue;
    }
    const two = src.slice(i, i + 2);
    if (["&&", "||", "==", "!=", "<=", ">="].includes(two)) {
      tokens.push({ t: "op", v: two });
      i += 2;
      continue;
    }
    if ("+-*/%<>!()[],.".includes(c)) {
      tokens.push({ t: "op", v: c });
      i++;
      continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let id = "";
      while (i < src.length && /[A-Za-z0-9_$]/.test(src[i])) id += src[i++];
      if (id === "__proto__" || id === "prototype" || id === "constructor") {
        throw new Error("forbidden identifier");
      }
      tokens.push({ t: "id", v: id });
      continue;
    }
    throw new Error("unexpected character: " + c);
  }
  tokens.push({ t: "eof" });
  return tokens;
}

function Parser(tokens, scope) {
  let p = 0;
  const cur = () => tokens[p];
  const eat = (t, v) => {
    const tok = cur();
    if (tok.t !== t || (v != null && tok.v !== v)) throw new Error("expected " + (v || t));
    p++;
    return tok;
  };
  const matchOp = (v) => cur().t === "op" && cur().v === v;

  function parseExpr() { return parseOr(); }
  function parseOr() {
    let left = parseAnd();
    while (matchOp("||")) { eat("op", "||"); left = left || parseAnd(); }
    return left;
  }
  function parseAnd() {
    let left = parseEq();
    while (matchOp("&&")) { eat("op", "&&"); left = left && parseEq(); }
    return left;
  }
  function parseEq() {
    let left = parseCmp();
    while (matchOp("==") || matchOp("!=")) {
      const op = eat("op").v;
      const right = parseCmp();
      left = op === "==" ? left == right : left != right;
    }
    return left;
  }
  function parseCmp() {
    let left = parseAdd();
    while (matchOp("<") || matchOp(">") || matchOp("<=") || matchOp(">=")) {
      const op = eat("op").v;
      const right = parseAdd();
      if (op === "<") left = left < right;
      else if (op === ">") left = left > right;
      else if (op === "<=") left = left <= right;
      else left = left >= right;
    }
    return left;
  }
  function parseAdd() {
    let left = parseMul();
    while (matchOp("+") || matchOp("-")) {
      const op = eat("op").v;
      const right = parseMul();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }
  function parseMul() {
    let left = parseUnary();
    while (matchOp("*") || matchOp("/") || matchOp("%")) {
      const op = eat("op").v;
      const right = parseUnary();
      if (op === "*") left = left * right;
      else if (op === "/") left = left / right;
      else left = left % right;
    }
    return left;
  }
  function parseUnary() {
    if (matchOp("!")) { eat("op", "!"); return !parseUnary(); }
    if (matchOp("-")) { eat("op", "-"); return -parseUnary(); }
    if (matchOp("+")) { eat("op", "+"); return +parseUnary(); }
    return parsePostfix();
  }
  function parsePostfix() {
    let value = parsePrimary();
    while (true) {
      if (matchOp(".")) {
        eat("op", ".");
        const id = eat("id").v;
        value = safeGet(value, id);
        continue;
      }
      if (matchOp("[")) {
        eat("op", "[");
        const idx = parseExpr();
        eat("op", "]");
        if (idx === "__proto__" || idx === "prototype" || idx === "constructor") throw new Error("forbidden identifier");
        value = value == null ? undefined : value[idx];
        continue;
      }
      break;
    }
    return value;
  }
  function parsePrimary() {
    const tok = cur();
    if (tok.t === "num" || tok.t === "str") { p++; return tok.v; }
    if (tok.t === "id") {
      p++;
      if (Object.prototype.hasOwnProperty.call(KEYWORDS, tok.v)) return KEYWORDS[tok.v];
      if (matchOp("(")) return callHelper(tok.v);
      return lookup(tok.v);
    }
    if (matchOp("(")) {
      eat("op", "(");
      const v = parseExpr();
      eat("op", ")");
      return v;
    }
    if (matchOp("[")) {
      eat("op", "[");
      const arr = [];
      if (!matchOp("]")) {
        arr.push(parseExpr());
        while (matchOp(",")) { eat("op", ","); arr.push(parseExpr()); }
      }
      eat("op", "]");
      return arr;
    }
    throw new Error("unexpected token");
  }
  function lookup(name) {
    if (name === "pipeline" || name === "vars") return scope.pipeline || scope;
    if (scope.pipeline && Object.prototype.hasOwnProperty.call(scope.pipeline, name)) return scope.pipeline[name];
    if (Object.prototype.hasOwnProperty.call(scope, name)) return scope[name];
    return safeGet(scope.pipeline || scope, name);
  }
  function callHelper(name) {
    eat("op", "(");
    const args = [];
    if (!matchOp(")")) {
      args.push(parseExpr());
      while (matchOp(",")) { eat("op", ","); args.push(parseExpr()); }
    }
    eat("op", ")");
    return helper(name, args);
  }
  return { parseExpr, leftover: () => cur().t !== "eof" };
}

function helper(name, args) {
  const a = args[0];
  switch (name) {
    case "len":
    case "length":
      if (a == null) return 0;
      if (typeof a === "string" || Array.isArray(a)) return a.length;
      return Object.keys(a).length;
    case "contains":
    case "includes":
      if (a == null) return false;
      if (typeof a === "string") return a.indexOf(String(args[1])) >= 0;
      if (Array.isArray(a)) return a.indexOf(args[1]) >= 0;
      return false;
    case "startsWith": return String(a || "").startsWith(String(args[1] || ""));
    case "endsWith": return String(a || "").endsWith(String(args[1] || ""));
    case "lower": return String(a == null ? "" : a).toLowerCase();
    case "upper": return String(a == null ? "" : a).toUpperCase();
    case "trim": return String(a == null ? "" : a).trim();
    case "abs": return Math.abs(Number(a));
    case "min": return Math.min(...args.map(Number));
    case "max": return Math.max(...args.map(Number));
    case "number": return Number(a);
    case "string": return String(a == null ? "" : a);
    case "bool": return !!a;
    default: throw new Error("unknown helper " + name);
  }
}

export function evaluate(expression, scope) {
  if (expression == null || expression === "") return true;
  if (typeof expression === "boolean" || typeof expression === "number") return expression;
  const tokens = tokenize(expression);
  const parser = Parser(tokens, scope || {});
  const value = parser.parseExpr();
  if (parser.leftover()) throw new Error("trailing tokens in expression");
  return value;
}

export function evaluateBool(expression, scope) {
  return !!evaluate(expression, scope);
}

export function tokenizeExpression(expression) {
  return tokenize(expression);
}

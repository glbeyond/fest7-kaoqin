/* FEST7 月结助手 · 员工提交页（v2 “FEST7 Ledger” 界面）
 * 流程：首页选类型 → 分步表单 → 提交前摘要 → 成功回执。提交接口与字段保持不变。
 * V13.7：新增「补班」（×1.0，只能按时间段、同一天；默认 18:15–20:15）；时段预览附 windowProblem 即时提示；
 * 补班提交成功后结果页显示后端返回的本人当月余额（只有补班结果带 balance）。
 * V13.8：中文 / Italiano 双语（文案在 i18n.js 的 t(key)，后端错误用 tx() 翻译）；发给后端的内容与语言无关。
 */
var EMP_CACHE_KEY = "fest7_employees_cache";
var LAST_EMP_KEY = "fest7_last_employee";

var TIMES = {
  full: ["08:45", "18:15", "全天", "sun"],
  am: ["08:45", "13:00", "上午", "sunrise"],
  pm: ["14:00", "18:15", "下午", "sunset"]
};
var QUICK_HOURS = { full: "8.5", am: "4.25", pm: "4.25" };

var state = {
  employees: [],
  step: "home",
  type: "leave",
  hoursMode: "range",
  f: null,
  errors: {},
  preview: { status: "wait", hours: 0, days: [], text: "" },
  confirm: false,
  requestId: null,
  submitting: false,
  justSubmitted: null,
  refreshing: false
};

function readLastEmp() { try { return localStorage.getItem(LAST_EMP_KEY) || ""; } catch (e) { return ""; } }
function writeLastEmp(id) { try { localStorage.setItem(LAST_EMP_KEY, id || ""); } catch (e) { /* ignore */ } }

function freshForm(type, keepEmp) {
  var prev = state.f || {};
  var last = keepEmp ? prev.employeeId : readLastEmp();
  var known = state.employees.some(function (e) { return e.id === last; });
  return {
    employeeId: known ? last : "",
    otherName: keepEmp ? !!prev.otherName : false,
    employeeName: keepEmp ? prev.employeeName || "" : "",
    date: todayISO(),
    endDate: todayISO(),
    startTime: type === "overtime" || type === "makeup" ? "18:15" : "08:45",
    endTime: type === "overtime" || type === "makeup" ? "20:15" : "13:00",
    hours: "",
    amount: "",
    sign: 1,
    note: ""
  };
}

function readEmpCache() {
  try {
    var parsed = JSON.parse(localStorage.getItem(EMP_CACHE_KEY) || "null");
    return parsed && parsed.employees ? parsed.employees : null;
  } catch (err) {
    return null;
  }
}

function writeEmpCache(employees) {
  try {
    localStorage.setItem(EMP_CACHE_KEY, JSON.stringify({ employees: employees, at: Date.now() }));
  } catch (err) { /* quota / private mode */ }
}

function sameEmployeeList(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  var i;
  for (i = 0; i < a.length; i++) {
    if (a[i].id !== b[i].id || a[i].name !== b[i].name) return false;
  }
  return true;
}

function loadEmployees() {
  return run("getEmployees").then(function (data) {
    state.employees = data.employees || [];
    writeEmpCache(state.employees);
    return state.employees;
  });
}

function empOptionsHtml(current) {
  return '<option value="" disabled' + (current ? "" : " selected") + ">" + esc(t("opt_choose")) + "</option>" +
    state.employees.map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (e.id === current ? " selected" : "") + ">" + esc(e.name) + "</option>";
    }).join("") + '<option value="__other__">' + esc(t("opt_other")) + "</option>";
}

/** 后台刷新到新名单时，只替换下拉选项，不打断正在填写的表单 */
function patchEmployeeSelect() {
  var sel = document.getElementById("emp-select");
  if (!sel) return false;
  var current = state.f ? state.f.employeeId : sel.value;
  var found = state.employees.some(function (e) { return e.id === current; });
  sel.innerHTML = empOptionsHtml(found ? current : "");
  if (!found && state.f) state.f.employeeId = "";
  return true;
}

function empName() {
  var f = state.f;
  if (!f) return "";
  if (f.otherName) return f.employeeName.trim();
  var hit = state.employees.filter(function (e) { return e.id === f.employeeId; })[0];
  return hit ? hit.name : "";
}

function shortDate(d) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || "");
  return m ? t("date_short", { m: Number(m[2]), d: Number(m[3]), mon: t("mon_" + Number(m[2])) }) : "";
}

/** 日期 + 星期：中文「12月5日 周六」，意大利语「sab 5 dic」 */
function dateLabel(d) {
  return t("date_wd", { date: shortDate(d), wd: weekdayCN(d) });
}

function rulesHtml() {
  return "<ul>" + ["r1", "r2", "r3", "r4", "r5", "r6", "r7"].map(function (k) { return "<li>" + esc(t(k)) + "</li>"; }).join("") + "</ul>";
}

/** 语言切换（中文 / Italiano）：放在首页顶部、表单顶栏、回执页右上角 */
function langSwitchHtml(cls) {
  var cur = getLang();
  return '<div class="lang-sw' + (cls ? " " + cls : "") + '" role="group" aria-label="' + esc(t("lang_aria")) + '">' +
    '<button type="button" data-act="lang" data-lang="zh" class="' + (cur === "zh" ? "on" : "") + '" aria-pressed="' + (cur === "zh") + '" lang="zh">中文</button>' +
    '<button type="button" data-act="lang" data-lang="it" class="' + (cur === "it" ? "on" : "") + '" aria-pressed="' + (cur === "it") + '" lang="it">Italiano</button></div>';
}

/** 小时文字：中文「5 小时」；意大利语「1 ora」「0.5 ore」（数字格式保持原样） */
function hoursUnit(h) { return t(Number(h) === 1 ? "h_one" : "h_many"); }
function hoursText(h) { return formatHours(h) + " " + hoursUnit(h); }

/* ---------------- 渲染 ---------------- */
function render() {
  setRefreshing(!!state.refreshing);
  var app = document.getElementById("app");
  document.body.classList.toggle("emp-form", state.step === "form");
  if (state.step === "done" && state.justSubmitted) app.innerHTML = renderDone();
  else if (state.step === "form") app.innerHTML = renderForm();
  else app.innerHTML = renderHome();
  if (state.step === "form") { liveDateCheck(); refreshPreview(); }
}

function versionHtml() {
  var v = typeof CHANGELOG !== "undefined" && CHANGELOG[0] ? CHANGELOG[0].version : "";
  return v ? '<div class="m-ver">' + esc(t("app_name")) + " " + esc(v) + "</div>" : "";
}

function renderHome() {
  var today = todayISO();
  var wd = weekdayCN(today);
  var weekend = isWeekendISO(today);
  function tile(type, title, desc) {
    return '<button type="button" class="card tile hover ' + type + '" data-act="start" data-type="' + type + '">' +
      '<span class="ti">' + I(TYPE_ICON[type]) + '</span><span><span class="tt" style="display:block">' + title + '</span><span class="td" style="display:block">' + desc + "</span></span>" +
      '<span class="go">' + I("chevron-right") + "</span></button>";
  }
  return '<header class="m-hero"><div class="deco"><i></i><i></i><i></i></div><div class="in">' +
    langSwitchHtml("on-hero") + (state.refreshing ? '<span class="sync-mini" id="sync-mini"><span class="dot"></span>' + esc(t("sync_mini")) + "</span>" : "") +
    '<img src="logo-white.png" alt="FEST7 Express" width="85" height="38"><h1>' + esc(t("app_name")) + "</h1><p>" + esc(t("hero_sub")) + "</p></div></header>" +
    '<main class="m-body">' +
    '<div class="card today"><div class="d"><b class="num">' + Number(today.slice(8)) + "</b><span>" + esc(t("mon_short", { m: Number(today.slice(5, 7)), mon: t("mon_" + Number(today.slice(5, 7))) })) + "</span></div>" +
    '<div><div class="t1">' + esc(t("today", { wd: wd, kind: t(weekend ? "kind_weekend" : "kind_workday") })) + '</div><div class="t2">' + esc(t("std_hours")) + "</div></div></div>" +
    '<h2 class="m-sec"><span class="echo" style="color:var(--color-primary)"></span>' + esc(t("choose")) + "</h2>" +
    '<div class="tiles">' +
    tile("leave", esc(t("type_leave")), esc(t("tile_leave_desc"))) +
    tile("makeup", esc(t("type_makeup")), esc(t("tile_makeup_desc"))) +
    tile("overtime", esc(t("type_overtime")), esc(t("tile_overtime_desc"))) +
    tile("custom", esc(t("tile_custom_title")), esc(t("tile_custom_desc"))) +
    "</div>" +
    '<div class="card" style="margin-top:14px;overflow:hidden"><div class="m-note">' + I("info") + "<span>" + esc(t("home_note")) + "</span></div>" +
    '<details class="rules"><summary><span class="l">' + I("circle-help") + esc(t("rules_title")) + '</span><span class="chev">' + I("chevron-down", "i-sm") + "</span></summary>" + rulesHtml() + "</details></div>" +
    '<footer class="m-foot"><a href="admin.html">' + I("shield-check", "i-xs") + esc(t("admin_link")) + "</a>" + versionHtml() + "</footer>" +
    "</main>";
}

function errHtml(key) {
  var m = state.errors[key];
  return m ? '<span class="err" id="err-' + key + '" role="alert">' + I("circle-alert", "i-xs") + esc(m) + "</span>" : "";
}

function quickMatch() {
  var f = state.f;
  var k = null;
  Object.keys(TIMES).forEach(function (q) { if (TIMES[q][0] === f.startTime && TIMES[q][1] === f.endTime) k = q; });
  return k;
}

function dateField(name, label, value) {
  return '<label class="field"><span class="label">' + label + ' <span class="req">*</span></span>' +
    '<span class="input-lead"><span class="lead">' + I("calendar") + '</span><input class="input' + (state.errors[name] ? " invalid" : "") + '" name="' + name + '" type="date" value="' + esc(value) + '" required>' +
    '<span class="trail hint" data-wd="' + name + '">' + weekdayCN(value) + "</span></span>" + errHtml(name) + "</label>";
}

function previewBoxHtml() {
  var p = state.preview;
  var cls = p.status === "ok" ? "" : p.status === "warn" ? " warn" : " wait";
  var big = p.status === "ok" ? '<span class="pv num">' + formatHours(p.hours) + "<small>" + esc(hoursUnit(p.hours)) + "</small></span>" :
    '<span class="pv">' + I(p.status === "warn" ? "triangle-alert" : "hourglass") + "</span>";
  var days = "";
  if (p.status === "ok" && p.days && p.days.length) {
    days = '<div class="day-chips">' + p.days.map(function (d) {
      var ds = typeof d === "string" ? d : d.date;
      return '<span class="day-chip">' + esc(dateLabel(ds)) + "</span>";
    }).join("") + "</div>";
  }
  return '<div class="preview' + cls + '" id="preview" aria-live="polite">' + big + '<div class="pt">' + esc(p.text || "") + days + "</div></div>";
}

function renderForm() {
  var f = state.f;
  var type = state.type;
  var mode = state.hoursMode;
  var isCustom = type === "custom";
  var title = t("title_" + type);
  var isMakeup = type === "makeup";

  var who = '<section class="card fcard"><div class="fh"><span class="n">1</span>' + esc(t("sec_who")) + "</div>" +
    (f.otherName ?
      '<label class="field"><span class="label">' + esc(t("label_name")) + ' <span class="req">*</span></span><input class="input' + (state.errors.employee ? " invalid" : "") + '" name="employeeName" id="emp-name" maxlength="40" autocomplete="name" placeholder="' + esc(t("ph_name")) + '" value="' + esc(f.employeeName) + '">' +
      errHtml("employee") + '<button type="button" class="btn btn-ghost btn-sm" data-act="pick-list" style="align-self:flex-start;padding:0">' + I("users", "i-xs") + esc(t("back_to_list")) + "</button></label>" :
      '<label class="field"><span class="label">' + esc(t("label_name")) + ' <span class="req">*</span></span><select class="select' + (state.errors.employee ? " invalid" : "") + '" name="employeeId" id="emp-select">' + empOptionsHtml(f.employeeId) + "</select>" +
      errHtml("employee") + (state.employees.length ? "" : '<span class="hint">' + esc(t("empty_roster")) + "</span>") + "</label>") +
    "</section>";

  var when = '<section class="card fcard"><div class="fh"><span class="n">2</span>' + esc(t(isCustom ? "sec_amount" : "sec_time")) + "</div>";
  if (isCustom) {
    when += dateField("date", t("label_date"), f.date) +
      '<div class="field gap"><span class="label">' + esc(t("label_type")) + ' <span class="req">*</span></span><div class="sign-seg" role="radiogroup">' +
      '<button type="button" role="radio" aria-checked="' + (f.sign > 0) + '" class="plus' + (f.sign > 0 ? " on" : "") + '" data-sign="1">' + I("plus", "i-sm") + esc(t("sign_plus")) + "</button>" +
      '<button type="button" role="radio" aria-checked="' + (f.sign < 0) + '" class="minus' + (f.sign < 0 ? " on" : "") + '" data-sign="-1">' + I("minus", "i-sm") + esc(t("sign_minus")) + "</button></div></div>" +
      '<label class="field gap"><span class="label">' + esc(t("label_amount")) + ' <span class="req">*</span></span><span class="amount-in"><span class="sg" style="color:' + (f.sign > 0 ? "var(--green-700)" : "var(--color-danger)") + '">' + (f.sign > 0 ? "+€" : MINUS + "€") + "</span>" +
      '<input class="input' + (state.errors.amount ? " invalid" : "") + '" name="amount" id="amount-in" inputmode="decimal" placeholder="0.00" autocomplete="off" value="' + esc(f.amount) + '"></span>' +
      errHtml("amount") + '<span class="hint">' + esc(t("hint_amount")) + "</span></label>";
  } else {
    var modes = [["range", t("mode_range")], ["direct", t("mode_direct")]];
    if (type === "leave") modes.push(["multi-day", t("mode_multi")]);
    if (isMakeup) {
      // 补班：只能按时间段、同一天（后端同样只接受 range）
      when += '<div class="mk-banner" id="mk-banner">' + I("calendar-check", "i-sm") + "<span>" + t("mk_banner") + "</span></div>";
    } else {
      when += '<div class="seg" role="tablist" id="mode-seg" style="margin-bottom:14px">' + modes.map(function (m) {
        return '<button type="button" role="tab" aria-selected="' + (m[0] === mode) + '" class="' + (m[0] === mode ? "on" : "") + '" data-mode="' + m[0] + '">' + m[1] + "</button>";
      }).join("") + "</div>";
    }
    if (mode === "multi-day") {
      when += '<div class="timepair">' + dateField("date", t("label_start_date"), f.date) + '<span class="to">' + I("arrow-right", "i-sm") + "</span>" + dateField("endDate", t("label_end_date"), f.endDate) + "</div>" +
        previewBoxHtml() + '<p class="hint" style="margin-top:8px">' + esc(t("hint_multi")) + "</p>";
    } else {
      when += dateField("date", t("label_date"), f.date);
      var qm = mode === "range" ? quickMatch() : null;
      var quick = '<div class="quick" role="group" aria-label="' + esc(t("quick_aria")) + '">' + ["am", "pm", "full"].map(function (k) {
        var on = mode === "range" ? qm === k : f.quickHours === k;
        return '<button type="button" class="chip' + (on ? " on" : "") + '" data-quick="' + k + '">' + I(TIMES[k][3], "i-xs") + esc(t("quick_" + k)) + "</button>";
      }).join("") + "</div>";
      if (mode === "range") {
        when += '<div class="timepair gap">' +
          '<label class="field"><span class="label">' + esc(t("label_from")) + ' <span class="req">*</span></span><input class="input num' + (state.errors.time ? " invalid" : "") + '" name="startTime" type="time" step="300" value="' + esc(f.startTime) + '"></label>' +
          '<span class="to">' + I("arrow-right", "i-sm") + "</span>" +
          '<label class="field"><span class="label">' + esc(t("label_to")) + ' <span class="req">*</span></span><input class="input num' + (state.errors.time ? " invalid" : "") + '" name="endTime" type="time" step="300" value="' + esc(f.endTime) + '"></label></div>' +
          errHtml("time") + (type === "leave" ? quick : "") + previewBoxHtml() +
          '<p class="hint" style="margin-top:8px"' + (isMakeup ? " data-mk-slots" : "") + ">" + esc(t(type === "leave" ? "hint_leave_range" : isMakeup ? "hint_mk_slots" : "hint_ot_range")) + "</p>";
      } else {
        when += '<label class="field gap"><span class="label">' + esc(t("label_hours")) + ' <span class="req">*</span></span><span class="input-lead"><span class="lead">' + I("clock") + '</span>' +
          '<input class="input num' + (state.errors.hours ? " invalid" : "") + '" name="hours" id="hours-in" inputmode="decimal" placeholder="' + esc(t("ph_hours")) + '" autocomplete="off" value="' + esc(f.hours) + '"><span class="trail hint">' + esc(t("unit_trail")) + '</span></span>' + errHtml("hours") + "</label>" +
          (type === "leave" ? quick : "") +
          '<p class="hint" style="margin-top:8px">' + esc(t(type === "leave" ? "hint_leave_direct" : "hint_ot_direct")) + "</p>";
      }
    }
  }
  when += "</section>";

  var noteReq = isCustom;
  var note = '<section class="card fcard"><div class="fh"><span class="n">3</span>' + esc(t("sec_note")) + (noteReq ? "" : '<span class="opt">' + esc(t("optional")) + "</span>") + "</div>" +
    '<label class="field"><span class="label sr-only">' + esc(t("sec_note")) + '</span><textarea class="textarea' + (state.errors.note ? " invalid" : "") + '" name="note" id="note-in" maxlength="200" rows="3" placeholder="' +
    esc(t(isCustom ? "ph_note_custom" : type === "leave" ? "ph_note_leave" : isMakeup ? "ph_note_makeup" : "ph_note_ot")) + '">' + esc(f.note) + "</textarea>" +
    errHtml("note") + '<span class="counter hint num" id="note-count">' + f.note.length + " / 200</span></label></section>";

  return '<header class="appbar"><div class="in"><button type="button" class="back" data-act="home" aria-label="' + esc(t("back")) + '">' + I("arrow-left") + "</button>" +
    '<span class="ttl">' + typeHtml(type, false) + esc(title) + "</span>" + langSwitchHtml("r") + "</div></header>" +
    '<form class="f-wrap" id="apply-form" novalidate>' + who + when + note + "</form>" +
    '<div class="bbar"><div class="in"><div class="sum" id="bbar-sum">' + bbarSumHtml() + "</div>" +
    '<button type="button" class="btn btn-primary btn-lg btn-block" id="review-btn" data-act="review">' + I("list-checks") + esc(t("review_btn")) + "</button></div></div>" +
    (state.confirm ? renderSheet() : "");
}

/** 当前表单对应的“计入”值：小时或金额（null 表示尚不能确定） */
function currentQuantity() {
  var f = state.f;
  if (state.type === "custom") {
    var a = parseMoneyInput(f.amount);
    return isNaN(a) || a <= 0 ? null : { amount: round2(f.sign * a) };
  }
  if (state.hoursMode === "direct") {
    var h = Number(String(f.hours).replace(",", "."));
    return f.hours !== "" && isFinite(h) && h > 0 ? { hours: h } : null;
  }
  return state.preview.status === "ok" && state.preview.hours > 0 ? { hours: state.preview.hours, days: state.preview.days } : null;
}

function bbarSumHtml() {
  var f = state.f;
  var q = currentQuantity();
  var dateTxt = state.hoursMode === "multi-day" && state.type !== "custom" ? shortDate(f.date) + "–" + shortDate(f.endDate) : dateLabel(f.date);
  var qty = !q ? '<span style="color:var(--color-text-4)">' + esc(t("to_fill")) + "</span>" :
    q.amount !== undefined ? moneyHtml(q.amount, { sign: true }) : "<b class=\"num\">" + esc(hoursText(q.hours)) + "</b>";
  var name = empName();
  return "<span>" + esc(dateTxt) + " · " + qty + "</span><span>" + (name ? I("user-round", "i-xs") + " <b>" + esc(name) + "</b>" : '<span style="color:var(--color-text-4)">' + esc(t("no_emp")) + "</span>") + "</span>";
}

function timeText() {
  var f = state.f;
  if (state.type === "custom") return "";
  if (state.hoursMode === "range") return f.startTime + "–" + f.endTime;
  if (state.hoursMode === "multi-day") return t("slot_days", { n: (state.preview.days || []).length });
  return t("slot_direct");
}

function renderSheet() {
  var f = state.f;
  var q = currentQuantity() || {};
  var type = state.type;
  var month = (f.date || "").slice(0, 7);
  var rows = [
    [esc(t("sr_who")), esc(empName()) + (f.otherName ? ' <span class="tag tag-muted">' + esc(t("manual")) + "</span>" : "")],
    [esc(t("sr_type")), typeHtml(type)],
    [esc(t(state.hoursMode === "multi-day" && type !== "custom" ? "sr_period" : "sr_date")), '<span class="num">' + esc(state.hoursMode === "multi-day" && type !== "custom" ? f.date + " → " + f.endDate : f.date + " " + weekdayCN(f.date)) + "</span>"]
  ];
  if (type !== "custom") rows.push([esc(t("sr_slot")), '<span class="num">' + esc(timeText()) + "</span>"]);
  var big = type === "custom" ? [esc(t("sr_amount")), moneyHtml(q.amount, { sign: true })] : [esc(t(type === "leave" ? "sr_dur_leave" : type === "makeup" ? "sr_dur_makeup" : "sr_dur_ot")), '<span class="num" style="font-size:20px">' + esc(hoursText(q.hours)) + "</span>"];
  var effect = t(type === "leave" ? "eff_leave" : type === "overtime" ? "eff_ot" : type === "makeup" ? "eff_mk" : (q.amount < 0 ? "eff_neg" : "eff_pos"));
  return '<div class="sheet-bg" id="sheet-bg" data-act="sheet-bg"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">' +
    '<div class="grab"></div><div class="sh-h"><h3 id="sheet-title">' + esc(t("sheet_title")) + '</h3><span class="tag tag-pending">' + I("hourglass", "i-xs") + esc(t("sheet_after")) + "</span></div>" +
    '<div class="sum-list">' + rows.map(function (r) { return '<div class="sr"><span>' + r[0] + "</span><b>" + r[1] + "</b></div>"; }).join("") +
    '<div class="sr big"><span>' + big[0] + "</span><b>" + big[1] + "</b></div>" +
    (f.note ? '<div class="sr"><span>' + esc(t("sr_note")) + '</span><b style="font-weight:500">' + esc(f.note) + "</b></div>" : "") + "</div>" +
    '<div class="m-note" style="padding:12px 2px 0">' + I("info") + "<span>" + t("sheet_note", { month: esc(formatMonthCN(month)), effect: esc(effect) }) + "</span></div>" +
    '<div class="sh-btns"><button type="button" class="btn btn-secondary btn-lg" data-act="sheet-close">' + I("pencil", "i-sm") + esc(t("sheet_back")) + "</button>" +
    '<button type="button" class="btn btn-primary btn-lg" id="submit-btn" data-act="submit">' + I("send", "i-sm") + esc(t("sheet_go")) + "</button></div>" +
    "</div></div>";
}

/** V13.7：补班提交成功后的本人当月余额（数据来自 submitApplication 返回的 balance，其他地方不显示） */
function balanceHtml(b) {
  var h = function (v) { v = Number(v) || 0; return '<b class="num">' + formatHours(v) + "</b> " + esc(hoursUnit(v)); };
  var remain = Math.max(0, Number(b.remainingHours) || 0);
  var over = Number(b.overBy) || 0;
  var noLeave = !(Number(b.approvedLeaveHours) > 0);
  var msg;
  if (over > 0) {
    msg = '<p class="mk-msg bad" data-bal-over>' + I("triangle-alert", "i-xs") + "<span>" +
      (noLeave ? esc(t("bal_noleave_pre")) : "") + t("bal_over", { n: '<b class="num">' + formatHours(over) + "</b>" }) +
      (noLeave ? esc(t("bal_noleave_post")) : "") + "</span></p>";
  } else if (remain === 0) {
    msg = '<p class="mk-msg note" data-bal-zero>' + I("info", "i-xs") + "<span>" + esc(t("bal_zero")) + "</span></p>";
  } else {
    msg = '<p class="mk-msg ok" data-bal-ok>' + I("circle-check", "i-xs") + "<span>" + esc(t("bal_ok")) + "</span></p>";
  }
  return '<div class="card mk-bal' + (over > 0 ? " over" : "") + '" id="mk-balance"><div class="mk-bh">' + I("calendar-check", "i-sm") + esc(t("bal_title", { month: formatMonthCN(b.month) })) + "</div>" +
    '<p class="mk-bt" data-bal-text>' + t("bal_text", { a: h(b.approvedLeaveHours), b: h(b.approvedMakeupHours), c: h(b.pendingMakeupHours), d: h(remain) }) + "</p>" + msg + "</div>";
}

function renderDone() {
  var r = state.justSubmitted;
  return '<div class="done-wrap"><div class="done-top">' + langSwitchHtml() + '</div><div class="ok-wrap"><div class="ok-badge"><div class="in">' + I("check") + "</div></div>" +
    "<h2>" + esc(t("done_title")) + "</h2><p>" + (r.count > 1 ? esc(t("done_n", { n: r.count })) : "") + esc(t("done_wait")) + "</p></div>" +
    '<div class="card receipt">' +
    '<div class="rr"><span>' + esc(t("rr_status")) + "</span><b>" + statusTag("pending") + "</b></div>" +
    '<div class="rr"><span>' + esc(t("rr_who")) + "</span><b>" + esc(r.name) + "</b></div>" +
    '<div class="rr"><span>' + typeHtml(r.type) + "</span><b class=\"num\">" + esc(r.when) + "</b></div>" +
    '<div class="rr"><span>' + esc(t(r.type === "custom" ? "rr_amount" : "rr_dur")) + "</span><b>" + (r.type === "custom" ? moneyHtml(r.amount, { sign: true }) : esc(hoursText(r.hours))) + "</b></div>" +
    '<div class="rr"><span>' + esc(t("rr_at")) + '</span><b class="num">' + esc(r.at) + "</b></div></div>" +
    (r.type === "makeup" && r.balance ? balanceHtml(r.balance) : "") +
    '<div class="done-btns"><button type="button" class="btn btn-primary btn-lg btn-block" data-act="again">' + I("plus") + esc(t("done_again", { type: t("type_" + r.type) })) + "</button>" +
    '<button type="button" class="btn btn-secondary btn-lg btn-block" data-act="home">' + I("house") + esc(t("done_home")) + "</button></div>" +
    '<p class="hint" style="text-align:center;margin-top:16px">' + esc(t("done_foot")) + "</p></div>";
}

/* ---------------- 工时预览（调用后端 previewHours，规则与结算一致） ---------------- */
var previewSeq = 0;
var previewTimer = null;

function setPreview(p) {
  state.preview = p;
  var box = document.getElementById("preview");
  if (box) box.outerHTML = previewBoxHtml();
  updateBbar();
}

function updateBbar() {
  var el = document.getElementById("bbar-sum");
  if (el) el.innerHTML = bbarSumHtml();
}

function refreshPreview() {
  var f = state.f;
  if (!f || state.type === "custom" || state.hoursMode === "direct") return Promise.resolve();
  var seq = ++previewSeq;
  var req;
  if (state.hoursMode === "multi-day") {
    if (!f.date || !f.endDate) { setPreview({ status: "wait", hours: 0, days: [], text: t("pv_pick_dates") }); return Promise.resolve(); }
    req = { type: "leave", hoursMode: "multi-day", date: f.date, endDate: f.endDate };
  } else {
    if (!f.startTime || !f.endTime) { setPreview({ status: "wait", hours: 0, days: [], text: t("pv_enter_times") }); return Promise.resolve(); }
    req = { type: state.type, startTime: f.startTime, endTime: f.endTime };
    if (state.type === "makeup") req.date = f.date; // V13.7：后端据日期返回 windowProblem
  }
  if (state.preview.status !== "ok") setPreview({ status: "wait", hours: 0, days: [], text: t("pv_calc") });
  return run("previewHours", req).then(function (data) {
    if (seq !== previewSeq) return;
    if (state.hoursMode === "multi-day") {
      if (!data.days || !data.days.length) setPreview({ status: "warn", hours: 0, days: [], text: t("pv_no_workdays") });
      else setPreview({ status: "ok", hours: data.hours, days: data.days, text: t("pv_multi", { n: data.days.length }) });
    } else if (state.type === "makeup" && data.hours <= 0) {
      setPreview({ status: "warn", hours: 0, days: [], text: t("pv_mk_end") });
    } else if (state.type === "makeup" && data.windowProblem) {
      setPreview({ status: "warn", hours: data.hours, days: [], windowProblem: data.windowProblem,
        text: tx(data.windowProblem) + t("pv_wp_suffix") });
    } else if (data.hours <= 0) {
      setPreview({ status: "warn", hours: 0, days: [], text: t(state.type === "overtime" ? "pv_zero_ot" : "pv_zero_leave") });
    } else {
      setPreview({ status: "ok", hours: data.hours, days: [], text: t("pv_ok", { s: f.startTime, e: f.endTime }) + t(state.type === "overtime" ? "pv_sfx_ot" : state.type === "makeup" ? "pv_sfx_mk" : "pv_sfx_leave") });
    }
  }).catch(function (err) {
    if (seq !== previewSeq) return;
    setPreview({ status: "warn", hours: 0, days: [], text: tx(err.message) || t("pv_fail") });
  });
}

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(refreshPreview, 250);
}

/* ---------------- 校验与提交 ---------------- */
function validate() {
  var f = state.f;
  var e = {};
  if (f.otherName ? !f.employeeName.trim() : !f.employeeId) e.employee = f.otherName ? t("v_write_name") : t("v_pick_name");
  var multi = state.type !== "custom" && state.hoursMode === "multi-day";
  var dp = dateProblem(f.date, multi ? "开始日期" : "日期");
  if (dp) e.date = dp;
  else if (state.type === "leave" && state.hoursMode !== "multi-day" && isWeekendISO(f.date)) e.date = t("msg_no_weekend_leave");
  if (state.type === "custom") {
    var a = parseMoneyInput(f.amount);
    if (!String(f.amount).trim()) e.amount = t("v_amount_req");
    else if (isNaN(a) || a <= 0) e.amount = t("v_amount_bad");
    if (!f.note.trim()) e.note = t("v_note_req");
  } else if (state.hoursMode === "direct") {
    var h = Number(String(f.hours).replace(",", "."));
    if (String(f.hours).trim() === "") e.hours = t("v_hours_req");
    else if (!isFinite(h) || h <= 0) e.hours = t("v_hours_pos");
    else if (hoursProblem(round2(h))) e.hours = hoursProblem(round2(h));
  } else if (state.hoursMode === "multi-day") {
    if (!f.endDate) e.endDate = t("v_end_req");
    else if (dateProblem(f.endDate, "结束日期")) e.endDate = dateProblem(f.endDate, "结束日期");
    else if (f.date && f.endDate < f.date) e.endDate = t("v_end_before");
    else if (state.preview.status !== "ok") e.endDate = state.preview.text || t("v_no_workdays");
  } else {
    if (!f.startTime || !f.endTime) e.time = t("v_time_req");
    else if (timeProblem(f.startTime, "开始时间", false)) e.time = timeProblem(f.startTime, "开始时间", false);
    else if (timeProblem(f.endTime, "结束时间", true)) e.time = timeProblem(f.endTime, "结束时间", true);
    else if (state.type === "makeup" && f.endTime <= f.startTime) e.time = t("v_mk_end");
    else if (state.type === "makeup" && state.preview.status === "warn") e.time = state.preview.windowProblem ? tx(state.preview.windowProblem) : (state.preview.text || t("v_mk_adjust"));
    else if (state.preview.status === "warn") e.time = t("v_zero");
  }
  return e;
}

function buildPayload() {
  var f = state.f;
  var payload = { type: state.type, hoursMode: state.hoursMode };
  if (f.otherName) payload.employeeName = f.employeeName.trim();
  else payload.employeeId = f.employeeId;
  payload.date = f.date;
  if (state.type !== "custom" && state.hoursMode === "multi-day") payload.endDate = f.endDate;
  payload.note = f.note.trim();
  if (state.type === "custom") payload.amount = round2(f.sign * parseMoneyInput(f.amount));
  else if (state.hoursMode === "range") {
    payload.startTime = f.startTime;
    payload.endTime = f.endTime;
  } else if (state.hoursMode === "direct") {
    payload.hours = Number(String(f.hours).replace(",", "."));
  }
  return payload;
}

function review(btn) {
  var go = function () {
    state.errors = validate();
    var keys = Object.keys(state.errors);
    if (keys.length) {
      state.confirm = false;
      render();
      var first = document.querySelector("#apply-form .invalid") || document.getElementById("err-" + keys[0]);
      if (first) {
        first.scrollIntoView({ block: "center", behavior: "smooth" });
        if (first.focus) first.focus({ preventScroll: true });
      }
      toast(state.errors[keys[0]], "err");
      return;
    }
    state.confirm = true;
    state.requestId = newRequestId(); // 每次打开确认弹层换新；弹层内失败重试沿用同一个
    Array.prototype.forEach.call(document.querySelectorAll("#toasts .toast.err"), function (t) { t.remove(); });
    render();
    var sb = document.getElementById("submit-btn");
    if (sb) sb.focus();
  };
  // 时间段 / 区间模式：确保预览是最新结果后再核对
  if (state.type !== "custom" && state.hoursMode !== "direct") {
    clearTimeout(previewTimer);
    withButtonBusy(btn, t("busy_calc"), refreshPreview).then(go, go);
  } else go();
}

/** 随机请求 ID（32 位十六进制）：同一次“确认提交”弹层内沿用，用于后端防重复入库 */
function newRequestId() {
  var out = "";
  try {
    var a = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < a.length; i++) out += ("0" + a[i].toString(16)).slice(-2);
  } catch (e) {
    for (var j = 0; j < 4; j++) out += Math.random().toString(16).slice(2, 10).padEnd(8, "0");
  }
  return out;
}

function submitNow(btn) {
  if (state.submitting) return;
  var payload = buildPayload();
  if (!state.requestId) state.requestId = newRequestId();
  payload.requestId = state.requestId;
  var name = empName();
  var q = currentQuantity() || {};
  var when = state.type !== "custom" && state.hoursMode === "multi-day" ? state.f.date + " → " + state.f.endDate :
    state.f.date + (state.type !== "custom" && state.hoursMode === "range" ? " " + state.f.startTime + "–" + state.f.endTime : "");
  state.submitting = true;
  // 重试时先清掉上一次失败的红色提示，避免成功后还留着“网络失败”
  Array.prototype.forEach.call(document.querySelectorAll("#toasts .toast.err"), function (t) { t.remove(); });
  withButtonBusy(btn, t("busy_send"), function () {
    return run("submitApplication", payload).then(function (result) {
      var n = result.count || (result.submissions && result.submissions.length) || 1;
      state.requestId = null; // 成功后换新：下一次提交用新的 ID
      if (!state.f.otherName) writeLastEmp(state.f.employeeId);
      state.justSubmitted = {
        count: n, type: state.type, name: name, when: when,
        hours: state.type === "custom" ? 0 : q.hours, amount: state.type === "custom" ? payload.amount : 0,
        at: localStamp(),
        balance: state.type === "makeup" && result.balance ? result.balance : null
      };
      // result.duplicate：之前的提交其实已成功（只是响应没收到），按成功处理，文案与普通成功一致
      toast(n > 1 ? t("toast_n", { n: n }) : t("toast_one"), "ok");
      state.submitting = false;
      state.confirm = false;
      state.step = "done";
      render();
      window.scrollTo(0, 0);
    });
  }).catch(function (err) {
    state.submitting = false;
    toast(tx(err.message), "err");
  });
}

function localStamp() {
  var d = new Date();
  var p = function (n) { return (n < 10 ? "0" : "") + n; };
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}

function startForm(type, keepEmp) {
  state.type = type;
  state.hoursMode = "range";
  state.f = freshForm(type, keepEmp);
  state.errors = {};
  state.confirm = false;
  state.preview = { status: "wait", hours: 0, days: [], text: t("pv_calc") };
  state.step = "form";
  render();
  window.scrollTo(0, 0);
}

function goHome() {
  state.step = "home";
  state.confirm = false;
  state.justSubmitted = null;
  render();
  window.scrollTo(0, 0);
}

function clearError(key) {
  if (!state.errors[key]) return;
  delete state.errors[key];
  var el = document.getElementById("err-" + key);
  if (el) el.remove();
  var map = { employee: ["employeeId", "employeeName"], time: ["startTime", "endTime"] };
  (map[key] || [key]).forEach(function (n) {
    var inp = document.querySelector('#apply-form [name="' + n + '"]');
    if (inp) inp.classList.remove("invalid");
  });
}

/** 在字段下方即时显示错误（不重绘整个表单，不打断输入） */
function setFieldError(key, msg) {
  state.errors[key] = msg;
  var inp = document.querySelector('#apply-form [name="' + key + '"]');
  if (!inp) return;
  inp.classList.add("invalid");
  var old = document.getElementById("err-" + key);
  if (old) old.remove();
  var label = inp.closest("label");
  if (label) label.insertAdjacentHTML("beforeend", errHtml(key));
}

/** 周六、周日不能请假（按时间段 / 直接填小时）：选到周末日期时立即提示；日期区间与加班不受影响 */
function liveDateCheck() {
  var f = state.f;
  if (!f || state.step !== "form") return;
  var bad = state.type === "leave" && state.hoursMode !== "multi-day" && isWeekendISO(f.date);
  if (bad) { if (state.errors.date !== t("msg_no_weekend_leave")) setFieldError("date", t("msg_no_weekend_leave")); }
  else if (state.errors.date === t("msg_no_weekend_leave")) clearError("date");
}

/* ---------------- 事件（全部委托在 #app 上） ---------------- */
/** 切换语言：原地重绘当前页面，表单内容（state.f）、已选类型和确认弹层都保留 */
function switchLang(lang) {
  if (!lang || lang === getLang()) return;
  var y = window.pageYOffset || 0;
  var errKeys = Object.keys(state.errors || {});
  setLang(lang);
  state.errors = {};
  if (state.step === "form") state.preview = { status: "wait", hours: 0, days: [], text: t("pv_calc") };
  render();
  window.scrollTo(0, y);
  if (state.step === "form" && errKeys.length) {
    // 已显示的校验错误按新语言重新生成（预览刷新后再校验，保证与预览文字同一语言）
    refreshPreview().then(function () {
      var all = validate(), keep = {};
      errKeys.forEach(function (k) { if (all[k]) keep[k] = all[k]; });
      state.errors = keep;
      render();
      window.scrollTo(0, y);
    });
  }
}

function onClick(e) {
  var tg = e.target.closest("[data-act],[data-mode],[data-quick],[data-sign]");
  if (!tg || state.submitting) return;
  var f = state.f;
  if (tg.hasAttribute("data-mode")) {
    state.hoursMode = tg.getAttribute("data-mode");
    state.errors = {};
    state.preview = { status: "wait", hours: 0, days: [], text: t("pv_calc") };
    render();
    return;
  }
  if (tg.hasAttribute("data-quick")) {
    var k = tg.getAttribute("data-quick");
    if (state.hoursMode === "range") {
      f.startTime = TIMES[k][0];
      f.endTime = TIMES[k][1];
      clearError("time");
    } else {
      f.hours = QUICK_HOURS[k];
      f.quickHours = k;
      clearError("hours");
    }
    render();
    return;
  }
  if (tg.hasAttribute("data-sign")) {
    f.sign = Number(tg.getAttribute("data-sign"));
    render();
    var am = document.getElementById("amount-in");
    if (am && !f.amount) am.focus();
    return;
  }
  var act = tg.getAttribute("data-act");
  if (act === "lang") switchLang(tg.getAttribute("data-lang"));
  else if (act === "start") startForm(tg.getAttribute("data-type"));
  else if (act === "home") goHome();
  else if (act === "again") startForm(state.justSubmitted ? state.justSubmitted.type : "leave", true);
  else if (act === "pick-list") { f.otherName = false; f.employeeId = ""; render(); }
  else if (act === "review") review(tg);
  else if (act === "submit") submitNow(tg);
  else if (act === "sheet-close") { state.confirm = false; render(); }
  else if (act === "sheet-bg" && e.target === tg) { state.confirm = false; render(); }
}

function onInput(e) {
  var el = e.target;
  var f = state.f;
  if (!f || !el.name) return;
  var n = el.name;
  if (n === "employeeId") {
    if (el.value === "__other__") { f.otherName = true; f.employeeId = ""; clearError("employee"); render(); var ni = document.getElementById("emp-name"); if (ni) ni.focus(); return; }
    f.employeeId = el.value;
    clearError("employee");
  } else if (n === "employeeName") { f.employeeName = el.value; clearError("employee"); }
  else if (n === "note") {
    f.note = el.value;
    clearError("note");
    var c = document.getElementById("note-count");
    if (c) c.textContent = el.value.length + " / 200";
  } else if (n === "amount") { f.amount = el.value; clearError("amount"); }
  else if (n === "hours") {
    f.hours = el.value;
    f.quickHours = null;
    clearError("hours");
    Array.prototype.forEach.call(document.querySelectorAll("[data-quick]"), function (b) { b.classList.toggle("on", QUICK_HOURS[b.getAttribute("data-quick")] === el.value && b.getAttribute("data-quick") === f.quickHours); });
  } else if (n === "date" || n === "endDate" || n === "startTime" || n === "endTime") {
    f[n] = el.value;
    var wd = document.querySelector('[data-wd="' + n + '"]');
    if (wd) wd.textContent = weekdayCN(el.value);
    clearError(n === "startTime" || n === "endTime" ? "time" : n);
    if (n === "date") liveDateCheck();
    if (n === "startTime" || n === "endTime") {
      var qm = quickMatch();
      Array.prototype.forEach.call(document.querySelectorAll("[data-quick]"), function (b) { b.classList.toggle("on", b.getAttribute("data-quick") === qm); });
    }
    if (n !== "date" || state.hoursMode === "multi-day" || state.type === "makeup") schedulePreview();
  }
  updateBbar();
}

function onKey(e) {
  if (e.key === "Escape" && state.confirm && !state.submitting) {
    state.confirm = false;
    render();
    var rb = document.getElementById("review-btn");
    if (rb) rb.focus();
  }
}

function boot() {
  warmupApi();
  var cached = readEmpCache();
  if (cached && cached.length) {
    state.employees = cached;
    state.refreshing = true;
    render();
  } else {
    showLoading("app", t("loading_roster"));
  }
  var previous = cached ? cached.slice() : [];
  loadEmployees().then(function () {
    state.refreshing = false;
    setRefreshing(false);
    var mini = document.getElementById("sync-mini");
    if (mini) mini.remove();
    if (!cached || !cached.length) {
      render();
      return;
    }
    if (!sameEmployeeList(previous, state.employees)) {
      if (state.step === "form") { patchEmployeeSelect(); updateBbar(); }
      else if (state.step === "home") render();
    }
  }).catch(function (err) {
    state.refreshing = false;
    setRefreshing(false);
    var mini = document.getElementById("sync-mini");
    if (mini) mini.remove();
    if (state.employees.length) {
      toast(tx(err.message) || t("roster_fail"), "err");
    } else {
      showLoadError("app", tx(err.message) || t("no_server"), boot);
    }
  });
}

(function bindOnce() {
  var app = document.getElementById("app");
  app.addEventListener("click", onClick);
  app.addEventListener("input", onInput);
  app.addEventListener("change", onInput);
  document.addEventListener("keydown", onKey);
})();
boot();

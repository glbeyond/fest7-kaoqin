/* FEST7 月结助手 · 员工页多语言（中文 / Italiano）。V13.8
 * 只被员工页（index.html）加载；后台页不加载本文件，后台界面保持中文。
 * - t(key, params)：按当前语言取文案，{name} 为占位符；意大利语缺失时退回中文，中文也没有就返回 key。
 * - tx(msg)：翻译后端返回的中文错误（精确匹配表 + 带数字 / 日期的正则）；表里没有就原样返回中文。
 * - 语言保存在 localStorage（fest7_lang）；首次访问：浏览器语言以 "it" 开头 → 意大利语，否则中文。
 * 金额、小时数的数字格式不在这里处理（保持原样）。
 */
var LANG_KEY = "fest7_lang";
var I18N_LANG = "zh";

var I18N = {
  zh: {
    page_title: "FEST7 月结助手 · 提交申请", app_name: "月结助手",
    loading: "正在加载…", loading_roster: "正在加载员工名单…", retry: "重试", busy: "处理中…", close: "关闭",
    pwa_text: "安装到桌面，打开更方便。", pwa_ios: "在 Safari 点底部分享按钮，再选择「添加到主屏幕」。", pwa_install: "安装",
    lang_aria: "语言",
    wd_0: "周日", wd_1: "周一", wd_2: "周二", wd_3: "周三", wd_4: "周四", wd_5: "周五", wd_6: "周六",
    month_year: "{y}年{n}月", date_short: "{m}月{d}日", date_wd: "{date} {wd}", mon_short: "{m}月",
    lbl_date: "日期", lbl_start_date: "开始日期", lbl_end_date: "结束日期", lbl_start_time: "开始时间", lbl_end_time: "结束时间",
    msg_pick: "请选择{label}",
    msg_bad_date: "{label}无效：「{v}」不是真实日期，请使用 YYYY-MM-DD 格式（例如 2026-11-03）",
    msg_bad_time: "{label}无效：「{v}」，请使用 HH:MM 格式（00:00–23:59）",
    msg_hours_cap: "单条申请最多 {max} 小时，当前为 {h} 小时。请拆分为多条申请",
    msg_no_weekend_leave: "周六、周日不能请假",
    type_leave: "请假", type_overtime: "加班", type_custom: "自定义", type_makeup: "补班",
    status_pending: "待审批", status_approved: "已通过", status_rejected: "已驳回",
    h_one: "小时", h_many: "小时",
    hero_sub: "请假 · 补班 · 加班 · 费用登记，无需登录", sync_mini: "更新名单…",
    today: "今天 {wd} · {kind}", kind_weekend: "周末", kind_workday: "工作日", std_hours: "标准工时 08:45–13:00 · 14:00–18:15",
    choose: "选择要提交的申请",
    tile_leave_desc: "按时间段、小时或日期区间 · 按小时费率扣款", tile_makeup_desc: "按小时费率 × 1.0 计发，不享受加班加成",
    tile_overtime_desc: "含周末与 18:15 之后 · 一律按费率 ×1.2", tile_custom_title: "自定义费用", tile_custom_desc: "垫付报销、临时补贴或工资扣款",
    home_note: "提交后状态为「待审批」，管理员通过后才计入当月工资结算。", rules_title: "计算规则说明", admin_link: "管理员入口",
    r1: "工作日为周一至周五；若法定假日落在工作日，仍按普通工作日计算。",
    r2: "标准工时：08:45–13:00、14:00–18:15，每天 8.5 小时。",
    r3: "小时费率 = 月基本工资 ÷（当月工作日数 × 8.5）。",
    r4: "请假按小时费率扣款；加班一律按小时费率 × 1.2 计发（含周末与工作时段外）；补班 ×1.0，补班时长不扣午休。",
    r5: "补班用来补回当月已批准的请假：只能按时间段填写同一天；工作日只能在 08:45 之前、13:00–14:00 午休或 18:15 之后，周末全天可补。每月补班合计不能超过当月已批准的请假时长，超出部分无法按补班批准。",
    r6: "周六、周日不能请假（日期区间请假自动跳过周末）；加班与补班不受影响。单条申请最多 24 小时。",
    r7: "自定义可正可负：垫付报销、临时补贴为正；扣款为负。",
    title_leave: "请假申请", title_overtime: "加班申请", title_custom: "自定义费用", title_makeup: "补班申请",
    back: "返回", sec_who: "申请人", label_name: "姓名", opt_choose: "请选择你的姓名", opt_other: "其他（手填姓名）",
    ph_name: "请输入你的姓名", back_to_list: "改回从名单选择", empty_roster: "名单为空，可选择「其他」手填姓名",
    sec_time: "时间", sec_amount: "日期与金额", label_date: "日期", label_start_date: "开始日期", label_end_date: "结束日期", label_type: "类型",
    sign_plus: "付给员工", sign_minus: "从工资扣除", label_amount: "金额（欧元）",
    hint_amount: "垫付报销、临时补贴选「付给员工」；罚款、借支等选「从工资扣除」。",
    mode_range: "按时间段", mode_direct: "直接填小时", mode_multi: "日期区间",
    mk_banner: "<b>按小时费率 × 1.0 计发</b>，不享受加班 ×1.2 加成；按实际时长计算，不扣午休。",
    hint_multi: "只计算区间内的工作日（周一至周五），每天 8.5 小时。",
    label_from: "开始", label_to: "结束",
    hint_leave_range: "只计算落在 08:45–13:00 与 14:00–18:15 内的时间，午休不计。",
    hint_mk_slots: "可补时段：工作日 08:45 之前、13:00–14:00 午休或 18:15 之后（整段须在同一时段内）；周六、周日全天可补。按实际时长计算，不扣午休。",
    hint_ot_range: "按实际起止时间计算，可跨越 18:15 之后，或在周末。",
    label_hours: "小时数", ph_hours: "例如 2.5", unit_trail: "小时",
    hint_leave_direct: "全天 = 8.5 小时，上午 / 下午各 4.25 小时。", hint_ot_direct: "填写实际加班时长，最小 0.25 小时。",
    quick_aria: "快捷时段", quick_full: "全天", quick_am: "上午", quick_pm: "下午",
    sec_note: "说明", optional: "（选填）",
    ph_note_custom: "例如：垫付快递费 3 月 12 日，附发票", ph_note_leave: "例如：看病、家里有事", ph_note_makeup: "例如：补回 12 月 3 日上午的请假", ph_note_ot: "例如：月底盘点",
    review_btn: "核对并提交", to_fill: "待填写", no_emp: "未选择申请人",
    pv_calc: "正在计算时长…", pv_pick_dates: "请选择开始和结束日期", pv_enter_times: "请填写开始和结束时间",
    pv_no_workdays: "所选区间内没有工作日（周一至周五）。", pv_multi: "将生成 {n} 条全天请假（每天 8.5 小时）",
    pv_mk_end: "补班的结束时间必须晚于开始时间（同一天内）。",
    pv_wp_suffix: "。工作日 08:45–13:00 / 14:00–18:15 是正常上班时间，不能算作补班。",
    pv_zero_ot: "自动计算时长为 0 小时。请检查结束时间是否晚于开始时间（午休 13:00–14:00 不计入）。",
    pv_zero_leave: "自动计算时长为 0 小时。请假只统计 08:45–13:00、14:00–18:15；或改用直接填写 / 按日期区间。",
    pv_ok: "自动计算时长 · {s}–{e}", pv_sfx_ot: " · 按 ×1.2 计发", pv_sfx_mk: " · 按 ×1.0 计发，不扣午休", pv_sfx_leave: " · 午休不计", pv_fail: "无法计算时长",
    v_pick_name: "请选择你的姓名", v_write_name: "请填写你的姓名",
    v_amount_req: "请填写金额", v_amount_bad: "请输入大于 0 的金额，例如 25.50", v_note_req: "自定义费用请写明用途",
    v_hours_req: "请填写小时数", v_hours_pos: "小时数需大于 0",
    v_end_req: "请选择结束日期", v_end_before: "结束日期不能早于开始日期", v_no_workdays: "所选区间内没有工作日",
    v_time_req: "请填写开始和结束时间", v_mk_end: "补班的结束时间必须晚于开始时间（同一天内）", v_zero: "时长为 0，请调整时间", v_mk_adjust: "请调整补班时间",
    sheet_title: "确认提交", sheet_after: "提交后：待审批", sr_who: "申请人", sr_type: "类型", sr_date: "日期", sr_period: "日期区间", sr_slot: "时段", manual: "手填",
    slot_direct: "直接填写小时", slot_days: "{n} 个工作日", sr_amount: "金额", sr_dur_leave: "请假时长", sr_dur_makeup: "补班时长", sr_dur_ot: "加班时长", sr_note: "说明",
    sheet_note: "审批通过后计入 <b>{month}</b> 的结算，{effect}。",
    eff_leave: "按小时费率从工资中扣除", eff_ot: "按小时费率 × 1.2 计发",
    eff_mk: "按小时费率 × 1.0 计发（不享受加班加成）；当月补班合计超过已批准请假的部分无法批准",
    eff_neg: "从工资中扣除", eff_pos: "随工资一起发放",
    sheet_back: "返回修改", sheet_go: "确认提交", busy_calc: "计算中…", busy_send: "提交中…",
    toast_n: "已提交 {n} 条请假，等待审批", toast_one: "已提交，等待审批",
    done_title: "已提交", done_n: "共 {n} 条申请，", done_wait: "等待管理员审批，通过后计入当月结算。",
    rr_status: "状态", rr_who: "申请人", rr_amount: "金额", rr_dur: "时长", rr_at: "提交时间",
    done_again: "再提交一笔{type}", done_home: "返回首页", done_foot: "如需修改或撤回，请联系管理员。",
    bal_title: "{month} 补班余额",
    bal_text: "本月已批准请假 {a}、已批准补班 {b}、待审批补班（含本条）{c}、剩余可补 {d}。",
    bal_noleave_pre: "本月还没有已批准的请假，", bal_over: "超出 {n} 小时，超出部分无法按补班批准，请联系管理员。",
    bal_noleave_post: "如请假还在审批中，批准后才可补班。", bal_zero: "本月可补时长已全部用完（含本条）。", bal_ok: "余额足够，等待管理员审批。",
    roster_fail: "名单刷新失败，先使用本地缓存", no_server: "无法连接服务器"
  },
  it: {
    page_title: "FEST7 Assistente mensile · Invia richiesta", app_name: "Assistente mensile",
    loading: "Caricamento…", loading_roster: "Caricamento elenco dipendenti…", retry: "Riprova", busy: "Attendere…", close: "Chiudi",
    pwa_text: "Installa l'app sulla schermata Home per aprirla più in fretta.", pwa_ios: "In Safari tocca il pulsante Condividi in basso, poi scegli «Aggiungi alla schermata Home».", pwa_install: "Installa",
    lang_aria: "Lingua",
    wd_0: "dom", wd_1: "lun", wd_2: "mar", wd_3: "mer", wd_4: "gio", wd_5: "ven", wd_6: "sab",
    mon_1: "gen", mon_2: "feb", mon_3: "mar", mon_4: "apr", mon_5: "mag", mon_6: "giu", mon_7: "lug", mon_8: "ago", mon_9: "set", mon_10: "ott", mon_11: "nov", mon_12: "dic",
    month_1: "gennaio", month_2: "febbraio", month_3: "marzo", month_4: "aprile", month_5: "maggio", month_6: "giugno", month_7: "luglio", month_8: "agosto", month_9: "settembre", month_10: "ottobre", month_11: "novembre", month_12: "dicembre",
    month_year: "{mname} {y}", date_short: "{d} {mon}", date_wd: "{wd} {date}", mon_short: "{mon}",
    lbl_date: "Data", lbl_start_date: "Data di inizio", lbl_end_date: "Data di fine", lbl_start_time: "Ora di inizio", lbl_end_time: "Ora di fine",
    msg_pick: "Scegli: {label}",
    msg_bad_date: "{label} non valida: «{v}» non è una data reale. Usa il formato AAAA-MM-GG (esempio 2026-11-03)",
    msg_bad_time: "{label} non valida: «{v}». Usa il formato HH:MM (00:00–23:59)",
    msg_hours_cap: "Una richiesta può avere al massimo {max} ore, ora sono {h} ore. Dividila in più richieste",
    msg_no_weekend_leave: "Sabato e domenica non si può chiedere permesso",
    type_leave: "Permesso", type_overtime: "Straordinario", type_custom: "Altre voci", type_makeup: "Recupero ore",
    status_pending: "In attesa", status_approved: "Approvato", status_rejected: "Rifiutato",
    h_one: "ora", h_many: "ore",
    hero_sub: "Permessi · Recupero ore · Straordinari · Altre voci. Senza login", sync_mini: "Aggiorno l'elenco…",
    today: "Oggi {wd} · {kind}", kind_weekend: "fine settimana", kind_workday: "giorno lavorativo", std_hours: "Orario standard 08:45–13:00 · 14:00–18:15",
    choose: "Che richiesta vuoi inviare?",
    tile_leave_desc: "A orario, a ore o per più giorni · si detrae dalla paga oraria", tile_makeup_desc: "Pagato a paga oraria × 1.0, senza maggiorazione dello straordinario",
    tile_overtime_desc: "Anche nel weekend e dopo le 18:15 · sempre paga oraria ×1.2", tile_custom_title: "Altre voci", tile_custom_desc: "Spese anticipate, indennità occasionali o trattenute sullo stipendio",
    home_note: "Dopo l'invio la richiesta è «In attesa». Viene conteggiata nello stipendio del mese solo dopo l'approvazione dell'amministratore.", rules_title: "Come si calcola", admin_link: "Area amministratore",
    r1: "I giorni lavorativi vanno dal lunedì al venerdì. Se un giorno festivo cade in un giorno lavorativo, conta comunque come giorno lavorativo normale.",
    r2: "Orario standard: 08:45–13:00 e 14:00–18:15, 8.5 ore al giorno.",
    r3: "Paga oraria = stipendio base mensile ÷ (giorni lavorativi del mese × 8.5).",
    r4: "Il permesso viene detratto dalla paga oraria. Lo straordinario è sempre pagato a paga oraria × 1.2 (anche nel weekend e fuori orario). Il recupero ore è × 1.0 e la pausa pranzo non viene detratta.",
    r5: "Il recupero ore serve a recuperare i permessi già approvati nel mese: si inserisce solo a orario, nello stesso giorno. Nei giorni lavorativi si può fare solo prima delle 08:45, nella pausa 13:00–14:00 o dopo le 18:15; nel weekend tutto il giorno. Il totale del mese non può superare le ore di permesso approvate: la parte in più non può essere approvata come recupero ore.",
    r6: "Sabato e domenica non si può chiedere permesso (nei permessi per più giorni il weekend viene saltato). Straordinario e recupero ore non hanno questo limite. Ogni richiesta può avere al massimo 24 ore.",
    r7: "Le altre voci possono essere positive o negative: rimborsi e indennità sono positivi, le trattenute sono negative.",
    title_leave: "Permesso", title_overtime: "Straordinario", title_custom: "Altre voci", title_makeup: "Recupero ore",
    back: "Indietro", sec_who: "Dipendente", label_name: "Nome", opt_choose: "Scegli il tuo nome", opt_other: "Altro (scrivi il nome)",
    ph_name: "Scrivi il tuo nome", back_to_list: "Scegli dall'elenco", empty_roster: "L'elenco è vuoto: scegli «Altro» e scrivi il tuo nome",
    sec_time: "Orario", sec_amount: "Data e importo", label_date: "Data", label_start_date: "Data di inizio", label_end_date: "Data di fine", label_type: "Tipo",
    sign_plus: "Da pagare al dipendente", sign_minus: "Da trattenere dallo stipendio", label_amount: "Importo (euro)",
    hint_amount: "Per rimborsi e indennità scegli «Da pagare al dipendente»; per multe o anticipi scegli «Da trattenere dallo stipendio».",
    mode_range: "A orario", mode_direct: "A ore", mode_multi: "Più giorni",
    mk_banner: "<b>Paga oraria × 1.0</b>, senza la maggiorazione ×1.2 dello straordinario. Si conta l'orario reale, senza detrarre la pausa pranzo.",
    hint_multi: "Si contano solo i giorni lavorativi (lun–ven), 8.5 ore al giorno.",
    label_from: "Dalle", label_to: "Alle",
    hint_leave_range: "Si contano solo le ore tra 08:45–13:00 e 14:00–18:15. La pausa pranzo non conta.",
    hint_mk_slots: "Orari validi: nei giorni lavorativi prima delle 08:45, nella pausa 13:00–14:00 o dopo le 18:15 (tutto l'orario nello stesso intervallo); sabato e domenica tutto il giorno. Si conta l'orario reale, senza detrarre la pausa pranzo.",
    hint_ot_range: "Si conta dall'ora di inizio all'ora di fine, anche dopo le 18:15 o nel weekend.",
    label_hours: "Ore", ph_hours: "Es. 2.5", unit_trail: "ore",
    hint_leave_direct: "Giornata intera = 8.5 ore, mattina o pomeriggio = 4.25 ore.", hint_ot_direct: "Scrivi le ore di straordinario fatte, minimo 0.25 ore.",
    quick_aria: "Orari rapidi", quick_full: "Giornata", quick_am: "Mattina", quick_pm: "Pomeriggio",
    sec_note: "Note", optional: " (facoltativo)",
    ph_note_custom: "Es. spedizione pagata il 12 marzo, con fattura", ph_note_leave: "Es. visita medica, motivi familiari", ph_note_makeup: "Es. recupero il permesso della mattina del 3 dicembre", ph_note_ot: "Es. inventario di fine mese",
    review_btn: "Controlla e invia", to_fill: "Da compilare", no_emp: "Nessun dipendente scelto",
    pv_calc: "Calcolo delle ore…", pv_pick_dates: "Scegli data di inizio e data di fine", pv_enter_times: "Inserisci ora di inizio e ora di fine",
    pv_no_workdays: "Nel periodo scelto non ci sono giorni lavorativi (lun–ven).", pv_multi: "Verranno create {n} richieste di permesso per giornata intera (8.5 ore al giorno)",
    pv_mk_end: "L'ora di fine del recupero deve essere dopo l'ora di inizio (nello stesso giorno).",
    pv_wp_suffix: ". Dalle 08:45 alle 13:00 e dalle 14:00 alle 18:15 è il normale orario di lavoro: non si può usare per il recupero ore.",
    pv_zero_ot: "Le ore calcolate sono 0. Controlla che l'ora di fine sia dopo l'ora di inizio (la pausa 13:00–14:00 non conta).",
    pv_zero_leave: "Le ore calcolate sono 0. Il permesso conta solo 08:45–13:00 e 14:00–18:15; oppure inserisci le ore a mano o scegli più giorni.",
    pv_ok: "Ore calcolate · {s}–{e}", pv_sfx_ot: " · pagato × 1.2", pv_sfx_mk: " · pagato × 1.0, senza detrarre la pausa pranzo", pv_sfx_leave: " · pausa pranzo esclusa", pv_fail: "Impossibile calcolare le ore",
    v_pick_name: "Scegli il tuo nome", v_write_name: "Scrivi il tuo nome",
    v_amount_req: "Scrivi l'importo", v_amount_bad: "Scrivi un importo maggiore di 0, per esempio 25.50", v_note_req: "Per le altre voci scrivi a cosa serve",
    v_hours_req: "Scrivi le ore", v_hours_pos: "Le ore devono essere più di 0",
    v_end_req: "Scegli la data di fine", v_end_before: "La data di fine non può essere prima della data di inizio", v_no_workdays: "Nel periodo scelto non ci sono giorni lavorativi",
    v_time_req: "Inserisci ora di inizio e ora di fine", v_mk_end: "L'ora di fine del recupero deve essere dopo l'ora di inizio (nello stesso giorno)", v_zero: "Le ore sono 0: cambia l'orario", v_mk_adjust: "Cambia l'orario del recupero",
    sheet_title: "Conferma invio", sheet_after: "Dopo l'invio: In attesa", sr_who: "Dipendente", sr_type: "Tipo", sr_date: "Data", sr_period: "Periodo", sr_slot: "Orario", manual: "scritto a mano",
    slot_direct: "Ore inserite a mano", slot_days: "{n} giorni lavorativi", sr_amount: "Importo", sr_dur_leave: "Durata del permesso", sr_dur_makeup: "Durata del recupero", sr_dur_ot: "Durata dello straordinario", sr_note: "Note",
    sheet_note: "Dopo l'approvazione sarà conteggiato nel mese di <b>{month}</b>: {effect}.",
    eff_leave: "detratto dallo stipendio alla paga oraria", eff_ot: "pagato a paga oraria × 1.2",
    eff_mk: "pagato a paga oraria × 1.0 (senza maggiorazione dello straordinario); le ore di recupero oltre i permessi approvati del mese non possono essere approvate",
    eff_neg: "detratto dallo stipendio", eff_pos: "pagato insieme allo stipendio",
    sheet_back: "Modifica", sheet_go: "Conferma e invia", busy_calc: "Calcolo…", busy_send: "Invio in corso…",
    toast_n: "Inviate {n} richieste di permesso, in attesa di approvazione", toast_one: "Richiesta inviata, in attesa di approvazione",
    done_title: "Richiesta inviata", done_n: "{n} richieste. ", done_wait: "In attesa dell'approvazione dell'amministratore. Dopo l'approvazione sarà conteggiata nel mese.",
    rr_status: "Stato", rr_who: "Dipendente", rr_amount: "Importo", rr_dur: "Durata", rr_at: "Inviata il",
    done_again: "Invia un'altra richiesta: {type}", done_home: "Torna alla home", done_foot: "Per modificare o annullare la richiesta, contatta l'amministratore.",
    bal_title: "Recupero ore · {month}",
    bal_text: "Questo mese: permessi approvati {a}, recupero approvato {b}, recupero in attesa (con questa richiesta) {c}, ancora da recuperare {d}.",
    bal_noleave_pre: "Questo mese non hai ancora permessi approvati. ", bal_over: "Superi di {n} ore: la parte in più non può essere approvata come recupero ore. Contatta l'amministratore.",
    bal_noleave_post: " Se il permesso è ancora in attesa, potrai recuperare solo dopo che sarà approvato.", bal_zero: "Le ore da recuperare di questo mese sono finite (compresa questa richiesta).", bal_ok: "Ore sufficienti. In attesa dell'approvazione dell'amministratore.",
    roster_fail: "Impossibile aggiornare l'elenco: uso quello salvato nel telefono", no_server: "Impossibile collegarsi al server"
  }
};

function i18nTpl(s, p) {
  return String(s).replace(/\{(\w+)\}/g, function (m, k) { return p && p[k] != null ? p[k] : m; });
}

function t(key, p) {
  var s = I18N[I18N_LANG] && I18N[I18N_LANG][key];
  if (s == null) s = I18N.zh[key];
  if (s == null) return key;
  return i18nTpl(s, p);
}

function getLang() { return I18N_LANG; }

function detectLang() {
  var saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (e) { /* ignore */ }
  if (saved === "zh" || saved === "it") return saved;
  var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
  return /^it\b/i.test(String(nav)) ? "it" : "zh";
}

/** 更新页面上不在 #app 里的静态文字（标题、安装提示、<html lang> 等） */
function applyStaticLang() {
  var it = I18N_LANG === "it";
  document.documentElement.setAttribute("lang", it ? "it" : "zh-CN");
  document.title = t("page_title");
  ["apple-mobile-web-app-title", "application-name"].forEach(function (n) {
    var m = document.querySelector('meta[name="' + n + '"]');
    if (m) m.setAttribute("content", t("app_name"));
  });
  var q = function (s) { return document.querySelector(s); };
  var el;
  if ((el = q("#app .emp-load .hint"))) el.textContent = t("loading");
  if ((el = q("#pwa-hint .pwa-hint-text"))) el.textContent = t("pwa_text");
  if ((el = q("#pwa-install"))) el.textContent = t("pwa_install");
  if ((el = q("#pwa-dismiss"))) el.setAttribute("aria-label", t("close"));
}

function setLang(lang) {
  if (lang !== "zh" && lang !== "it") return;
  I18N_LANG = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
  applyStaticLang();
  try { window.dispatchEvent(new Event("fest7-lang")); } catch (e) { /* ignore */ }
}

/* ---------------- 后端错误信息 → 意大利语（后端保持不变） ---------------- */
var TX_EXACT = {
  "性质无效": "Tipo di richiesta non valido",
  "请填写非零金额": "Scrivi un importo diverso da zero",
  "自定义项目需要填写说明": "Per le altre voci devi scrivere una nota",
  "请选择日期": "Scegli la data",
  "请选择请假起止日期": "Scegli la data di inizio e la data di fine del permesso",
  "所选区间内没有工作日（周一至周五）": "Nel periodo scelto non ci sono giorni lavorativi (lun–ven)",
  "请填写大于 0 的小时数": "Scrivi un numero di ore maggiore di 0",
  "未找到该员工": "Dipendente non trovato",
  "该员工已停用，请联系管理员": "Questo dipendente è disattivato. Contatta l'amministratore",
  "请填写申请人姓名": "Scrivi il tuo nome",
  "周六、周日不能请假": "Sabato e domenica non si può chiedere permesso",
  "该时段已有其他申请": "In questo orario c'è già un'altra richiesta",
  "补班只能按时间段填写（开始时间和结束时间），不能直接填写小时数或按日期区间": "Il recupero ore si inserisce solo a orario (ora di inizio e ora di fine), non a ore e non per più giorni",
  "补班只能由名单中的员工提交，请从名单中选择姓名": "Il recupero ore può essere inviato solo dai dipendenti dell'elenco: scegli il tuo nome dall'elenco",
  "补班只能填写同一天内的时间段": "Il recupero ore deve essere nello stesso giorno",
  "请填写补班的开始时间和结束时间": "Inserisci l'ora di inizio e l'ora di fine del recupero ore",
  "补班的结束时间必须晚于开始时间": "L'ora di fine del recupero deve essere dopo l'ora di inizio",
  "补班的开始、结束时间无效": "Ora di inizio o di fine del recupero non valida",
  "工作日只能在 08:45 之前、13:00–14:00 午休或 18:15 之后补班；周末全天可补": "Nei giorni lavorativi il recupero ore si può fare solo prima delle 08:45, nella pausa 13:00–14:00 o dopo le 18:15; nel weekend tutto il giorno",
  "计算出的加班小时数为 0，请检查时间（午休 13:00–14:00 不计入）或改用直接填写小时": "Le ore di straordinario calcolate sono 0: controlla gli orari (la pausa 13:00–14:00 non conta) oppure inserisci le ore a mano",
  "计算出的请假小时数为 0，请检查时间是否落在工作时段内，或改用直接填写小时 / 按日期区间": "Le ore di permesso calcolate sono 0: controlla che l'orario sia dentro l'orario di lavoro, oppure inserisci le ore a mano o scegli più giorni",
  "未知或不允许的操作": "Operazione non consentita",
  "args 必须是数组": "Richiesta non valida",
  "未配置 API_URL": "Indirizzo del server non configurato",
  "请求失败": "Richiesta non riuscita",
  "服务器返回了无法解析的内容，请稍后重试": "Risposta del server non valida. Riprova più tardi",
  "网络连接失败，请检查网络后重试": "Connessione non riuscita. Controlla la rete e riprova"
};
var TX_LABELS = { "日期": "lbl_date", "开始日期": "lbl_start_date", "结束日期": "lbl_end_date", "开始时间": "lbl_start_time", "结束时间": "lbl_end_time" };
function txLabel(l) { return TX_LABELS[l] ? I18N.it[TX_LABELS[l]] : l; }
function txMonth(y, m) { return I18N.it["month_" + Number(m)] + " " + y; }
function txH(h) { return h + " " + (Number(h) === 1 ? "ora" : "ore"); }
var TX_PATTERNS = [
  [/^请选择(.+)$/, function (m) { return "Scegli: " + txLabel(m[1]).toLowerCase(); }],
  [/^(.+)无效：「(.*)」不是真实日期，请使用 YYYY-MM-DD 格式（例如 2026-11-03）$/, function (m) { return txLabel(m[1]) + " non valida: «" + m[2] + "» non è una data reale. Usa il formato AAAA-MM-GG (esempio 2026-11-03)"; }],
  [/^(.+)无效：「(.*)」，请使用 HH:MM 格式（00:00–23:59）$/, function (m) { return txLabel(m[1]) + " non valida: «" + m[2] + "». Usa il formato HH:MM (00:00–23:59)"; }],
  [/^单条申请最多 (\d+(?:\.\d+)?) 小时，当前为 (\d+(?:\.\d+)?) 小时。请拆分为多条申请$/, function (m) { return "Una richiesta può avere al massimo " + txH(m[1]) + ", ora sono " + txH(m[2]) + ". Dividila in più richieste"; }],
  [/^(\d{4})年(\d{1,2})月已结算锁定，不能再提交该月的申请，请联系管理员。$/, function (m) { return "Il mese di " + txMonth(m[1], m[2]) + " è chiuso: non si possono più inviare richieste per questo mese. Contatta l'amministratore."; }],
  [/^网络错误（HTTP (\d+)），请稍后重试$/, function (m) { return "Errore di rete (HTTP " + m[1] + "). Riprova più tardi"; }],
  [/^找不到数据表格/, function () { return "Foglio dati non trovato. Contatta l'amministratore"; }],
  [/Lock timeout|could not obtain lock/i, function () { return "Il sistema è occupato. Riprova tra poco"; }],
  [/^批准后将超出可补班余额 (\d+(?:\.\d+)?) 小时：员工「(.*)」(\d{4})年(\d{1,2})月已批准请假 (\d+(?:\.\d+)?) 小时，批准后已批准补班将为 (\d+(?:\.\d+)?) 小时(?:（当月还有 (\d+(?:\.\d+)?) 小时请假待审批，批准后才计入余额）)?。可把本条改小后再批准，或驳回$/,
    function (m) { return "Con l'approvazione si superano di " + txH(m[1]) + " le ore di recupero possibili: dipendente «" + m[2] + "», " + txMonth(m[3], m[4]) + ", permessi approvati " + txH(m[5]) + ", recupero approvato dopo l'approvazione " + txH(m[6]) + (m[7] ? " (nel mese ci sono altre " + txH(m[7]) + " di permesso in attesa: contano solo dopo l'approvazione)" : "") + ". Riduci questa richiesta prima di approvarla, oppure rifiutala"; }],
  [/^员工「(.*)」(\d{4})年(\d{1,2})月已有 (\d+(?:\.\d+)?) 小时已批准补班，此操作后已批准请假只剩 (\d+(?:\.\d+)?) 小时，将超出 (\d+(?:\.\d+)?) 小时。请先处理补班（改小、驳回或撤销补班审批）后再操作$/,
    function (m) { return "Dipendente «" + m[1] + "», " + txMonth(m[2], m[3]) + ": ci sono già " + txH(m[4]) + " di recupero approvato; dopo questa operazione i permessi approvati sarebbero solo " + txH(m[5]) + ", cioè " + txH(m[6]) + " in meno. Prima sistema il recupero ore (riducilo, rifiutalo o annulla l'approvazione)"; }]
];

/** 翻译后端 / 网络错误；中文界面原样返回；表里没有的原样返回中文（兜底） */
function tx(msg) {
  msg = msg == null ? "" : String(msg);
  if (I18N_LANG !== "it") return msg;
  if (Object.prototype.hasOwnProperty.call(TX_EXACT, msg)) return TX_EXACT[msg];
  var i, m;
  for (i = 0; i < TX_PATTERNS.length; i++) {
    m = TX_PATTERNS[i][0].exec(msg);
    if (m) return TX_PATTERNS[i][1](m);
  }
  return msg;
}

I18N_LANG = detectLang();
applyStaticLang();

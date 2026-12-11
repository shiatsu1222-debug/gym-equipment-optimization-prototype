/* 后台角色权限示意：按原系统 BackendAccess 默认权限显示侧栏与操作。
   同一页面用 ?role=tech 表示维修人员视角，?role=ops 表示场馆管理员视角；不带参数时按页面默认角色。
   超级管理员拥有全部权限，使用同一套后台页面，本原型不单独制作超级管理员页面。 */
(function () {
  var file = (location.pathname.split("/").pop() || "").toLowerCase();
  var q = (new URLSearchParams(location.search).get("role") || "").toLowerCase();
  var TECH_DEFAULT = { "admin-issue-a2.html": 1 };
  var role = q === "tech" ? "tech" : q === "ops" ? "ops" : (TECH_DEFAULT[file] ? "tech" : "ops");
  var tech = role === "tech";
  document.documentElement.setAttribute("data-backend-role", role);

  var ACTIVE = {
    "admin-overview-risk.html": "overview",
    "admin-equipment.html": "equipment",
    "admin-health-detail.html": "equipment",
    "admin-reservations.html": "reservations",
    "admin-issues.html": "issues",
    "admin-issue-a2.html": "issues",
    "admin-issue-wx16.html": "issues",
    "admin-issue-accept.html": "issues",
    "admin-issue-b1.html": "issues",
    "admin-issue-warranty.html": "issues",
    "admin-issue-wx20.html": "issues",
    "admin-care-dynamic.html": "care",
    "admin-warranty.html": "care",
    "admin-issue-d1.html": "care",
    "admin-inspection.html": "inspection",
    "admin-inspection-detail.html": "inspection",
    "admin-inspection-aero.html": "inspection",
    "admin-inspection-create.html": "inspection",
    "admin-members.html": "members",
    "admin-member-detail.html": "members",
    "admin-member-feedback.html": "feedback",
    "admin-reservation-detail.html": "reservations",
  };
  var active = ACTIVE[file] || "";

  // roles: 该菜单对哪些角色开放；href 为空表示本原型未展开（灰色）
  var MENU = [
    { key: "overview", label: "场馆概览", sym: "▦", href: "admin-overview-risk.html", roles: "ot" },
    { key: "equipment", label: "器材管理", sym: "◇", href: "admin-equipment.html", roles: "ot" },
    { key: "reservations", label: "预约管理", sym: "▤", href: "admin-reservations.html", roles: "o" },
    { key: "issues", label: "维修工单", sym: "⚒", href: "admin-issues.html", roles: "ot" },
    { key: "care", label: "保养与保修", sym: "◷", href: "admin-care-dynamic.html", roles: "ot" },
    { key: "inspection", label: "巡检任务", sym: "☑", href: "admin-inspection.html", roles: "ot" },
    { key: "qr", label: "器材二维码", sym: "▦", roles: "o" },
    { key: "messages", label: "站内消息", sym: "✉", roles: "ot" },
    { key: "members", label: "会员管理", sym: "♙", href: "admin-members.html", roles: "o" },
    { key: "audit", label: "操作记录", sym: "▥", roles: "ot" },
    { key: "profile", label: "个人设置", sym: "◎", roles: "ot" },
    { key: "feedback", label: "会员意见反馈", sym: "✉", href: "admin-member-feedback.html", roles: "o" }
  ];

  function withRole(href) {
    if (!href) return href;
    var m = href.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    if (!m) return href;
    var path = m[1], query = m[2] || "", hash = m[3] || "";
    if (!/^admin-[^/]*\.html$/.test(path)) return href;
    var p = new URLSearchParams(query.replace(/^\?/, ""));
    if (tech) p.set("role", "tech");
    else if (TECH_DEFAULT[path.split("/").pop().toLowerCase()]) p.set("role", "ops"); // 默认维修人员的页面，管理员进入时显式带 role=ops
    else if (p.get("role") === "tech") p.delete("role");
    var s = p.toString();
    return path + (s ? "?" + s : "") + hash;
  }

  function buildNav() {
    var nav = document.querySelector(".sidebar nav");
    if (!nav) return;
    var html = "";
    MENU.forEach(function (it) {
      if (it.roles.indexOf(tech ? "t" : "o") < 0) return;
      var cls = "nav-link" + (it.key === active ? " active" : "");
      if (it.href) html += '<a class="' + cls + '" href="' + withRole(it.href) + '"><span class="symbol">' + it.sym + "</span>" + it.label + "</a>\n";
      else html += '<span class="' + cls + ' muted-nav" ><span class="symbol">' + it.sym + "</span>" + it.label + "</span>\n";
    });
    nav.innerHTML = html;
  }

  function setActor() {
    var a = document.querySelector(".topbar .actor");
    if (!a) return;
    if (tech) {
      var ro = file === "admin-warranty.html" ? " · 只读台账" : "";
      a.innerHTML = '<span class="avatar">维</span><div><strong>维修人员</strong><small>TECH · 3001' + ro + "</small></div>";
    } else {
      a.innerHTML = '<span class="avatar">管</span><div><strong>场馆管理员</strong><small>OPS · 2001</small></div>';
    }
  }

  function rewriteLinks() {
    document.querySelectorAll("a[href]").forEach(function (a) {
      if (a.closest(".sidebar")) return;
      var h = a.getAttribute("href");
      var n = withRole(h);
      if (n !== h) a.setAttribute("href", n);
    });
  }

  function removeAll(sel) { document.querySelectorAll(sel).forEach(function (e) { e.remove(); }); }
  function buttonsByText(texts) {
    return Array.prototype.filter.call(document.querySelectorAll("button, a.btn"), function (b) {
      return texts.indexOf((b.textContent || "").trim()) >= 0;
    });
  }
  function notice(text, before) {
    var d = document.createElement("div");
    d.className = "notice";
    d.setAttribute("data-role-note", "1");
    d.textContent = text;
    if (before && before.parentNode) before.parentNode.insertBefore(d, before);
    else { var main = document.querySelector("main.main"); if (main) main.insertBefore(d, main.firstChild); }
    return d;
  }
  function readonlyFields(root) {
    (root || document).querySelectorAll("main input, main textarea, main select").forEach(function (e) {
      if (e.closest(".filter-bar") && file === "admin-warranty.html") return;
      e.disabled = true;
    });
  }

  function adjustTech() {
    // 创建巡检：仅管理员
    removeAll('a[href^="admin-inspection-create.html"]');
    if (file === "admin-care-dynamic.html") {
      var tab = document.querySelector('.category-row a.tab[href^="admin-warranty.html"]');
      if (tab) tab.textContent = "保修台账（只读）";
      buttonsByText(["分配账号负责人"]).forEach(function (b) { b.remove(); });
    }
    if (file === "admin-warranty.html") {
      var ban = document.getElementById("tech-banner");
      if (ban) ban.hidden = false;
      removeAll('a[href^="admin-issue-d1.html"]');
      removeAll('a[href^="admin-issue-wx20.html"]');
    }
    if (file === "admin-inspection-create.html") {
      // 直接输入地址进入创建页时，维修人员也不能创建
      buttonsByText(["创建任务"]).forEach(function (b) { b.remove(); });
      readonlyFields();
      notice("巡检任务由场馆管理员创建，维修人员负责执行，此处仅可查看。");
    }
    if (file === "admin-issues.html") {
      // ISSUE_VIEW 范围为 ASSIGNED：只保留分配给本人（3001）的工单
      document.querySelectorAll("main .panel a.task-row").forEach(function (row) {
        if (row.getAttribute("data-assignee") !== "3001") row.remove();
      });
      var n = document.querySelector(".notice.green");
      if (n) n.textContent = "仅显示分配给本人（3001）的工单。打开「WX18」可提交维修结果；受理派单与验收由管理员完成。";
    }
    // 受理派单 / 验收 / 登记送修 / 返修登记：维修人员默认无 ISSUE_PROCESS、ISSUE_REVIEW 权限，保持只读
    var mgr = {
      "admin-issue-b1.html": ["核实并派单"],
      "admin-issue-warranty.html": ["受理并派单", "改为厂家送修"],
      "admin-issue-accept.html": ["验收通过", "退回维修"],
      "admin-issue-d1.html": ["确认登记送修"],
      "admin-issue-wx20.html": ["保存返修结果"]
    }[file];
    if (mgr) {
      var btns = buttonsByText(mgr);
      var anchor = btns.length ? btns[0].closest(".actions") : null;
      btns.forEach(function (b) { b.remove(); });
      if (file === "admin-issue-d1.html") removeAll('a.btn[href^="admin-warranty.html"]');
      readonlyFields();
      notice("此环节由场馆管理员处理（受理派单、验收、登记送修），维修人员仅可查看。", anchor);
    }
  }

  function adjustOps() {
    if (file === "admin-care-dynamic.html") {
      var tab = document.querySelector('.category-row a.tab[href^="admin-warranty.html"]');
      if (tab) tab.textContent = "保修台账";
    }
    if (file === "admin-issue-a2.html") {
      // 接单与提交维修结果属于维修人员（ISSUE_EXECUTE）
      var btns = buttonsByText(["确认接单", "提交结果待验收"]);
      var anchor = btns.length ? btns[0].closest(".actions") : null;
      btns.forEach(function (b) { b.remove(); });
      readonlyFields(document.querySelectorAll("main .panel")[1]);
      var h = document.querySelector("main h3 + p.small.muted");
      if (h && /维修人员可操作项|当前为维修人员/.test(h.textContent)) h.textContent = "接单与提交维修结果由负责维修人员（3001）操作，管理员在此查看进度。";
      var t = document.querySelector("main h3");
      document.querySelectorAll("main h3").forEach(function (x) { if (/维修执行/.test(x.textContent)) x.textContent = "维修执行（进度查看）"; });
      var ph = document.querySelector("main h3 + p.small.muted");
      if (ph && /工单已接单/.test(ph.textContent)) ph.textContent = "工单已接单，维修人员（3001）正在维修中。维修人员提交结果后，由管理员验收。";
      notice("维修人员提交结果后，由管理员在待验收工单中验收。", anchor);
    }
  }

  function adjustTechScope() {
    // 维修人员只看本人范围：场馆概览不显示全场预约统计和未派给本人的待办
    if (file === "admin-overview-risk.html") {
      var stats = document.getElementById("ov-stats");
      if (stats) stats.remove();
      document.querySelectorAll('main [data-scope="venue"]').forEach(function (e) { e.remove(); });
      document.querySelectorAll('main [data-scope="tech"]').forEach(function (e) { e.hidden = false; });
      var intro = document.getElementById("ov-intro");
      if (intro) {
        var h2 = intro.querySelector("h2"), p = intro.querySelector("p"), eb = intro.querySelector(".eyebrow");
        if (eb) eb.textContent = "WORKSPACE / MY RESPONSIBILITIES";
        if (h2) h2.textContent = "今天的任务，从这里开始";
        if (p) p.textContent = "按当前授权展示分配给本人（3001）的工单、保养与巡检任务，以及相关器材的健康度提示。";
      }
      // 健康度：只列与本人任务相关的器材（A2：WX18 维修中、IP-228 巡检、A2 保养；B1：IP-231 巡检、B1 保养），不作为全场风险列表
      var rt = document.getElementById("ov-risk-title");
      if (rt) rt.innerHTML = '与我的任务相关的器材健康度 <span class="count">2 台</span>';
      var b1 = document.querySelector('#ov-risk a[href^="admin-health-detail.html?eq=B1"] small');
      if (b1) b1.textContent = "EQ-SMITH-01 · 健康度 52 · 高风险 · 关联巡检 IP-231";
      var a2 = document.querySelector('#ov-risk a[href^="admin-health-detail.html?eq=A2"] small');
      if (a2) a2.textContent = "EQ-RUN-02 · 健康度 18 · 优先检查 · 关联工单 WX18";
      var todo = document.querySelector("main h3");
      document.querySelectorAll("main h3").forEach(function (h) { if (h.textContent.trim() === "今日待办") h.textContent = "我的待办"; });
    }
    // 数据统计：维修人员只看本人任务，不显示全场排行与全场导出
    if (file === "admin-stats.html") {
      ["st-filter", "st-cards", "st-rank"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
      var t = document.getElementById("st-tech");
      if (t) t.hidden = false;
      var intro = document.getElementById("st-intro");
      if (intro) {
        var h2 = intro.querySelector("h2"), p = intro.querySelector("p");
        if (h2) h2.textContent = "我的任务统计";
        if (p) p.textContent = "汇总分配给本人（3001）的维修工单、保养与巡检任务及处理进度。";
      }
      var h1 = document.querySelector(".topbar h1");
      if (h1) h1.textContent = "我的任务统计";
    }
  }

  function denyTechBusiness() {
    var denied = {
      "admin-members.html": "会员管理",
      "admin-member-detail.html": "会员管理",
      "admin-member-feedback.html": "会员意见反馈",
      "admin-reservations.html": "预约管理",
      "admin-reservation-detail.html": "预约管理"
    }[file];
    if (!tech || !denied) return;
    var main = document.querySelector("main.main");
    if (!main) return;
    main.innerHTML = '<div class="notice">维修人员没有「' + denied + '」权限，不能查看或处理这里的内容。</div><div class="footer-nav"><a href="admin-overview-risk.html?role=tech">返回场馆概览</a></div>';
  }

  function run() {
    buildNav();
    setActor();
    if (tech) adjustTech(); else adjustOps();
    if (tech) adjustTechScope();
    denyTechBusiness();
    rewriteLinks();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();

/* Dùng chung cho mọi trang mới. Nội dung lấy từ thư mục data/ (chỉnh bằng Pages CMS). */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const load = (name) => fetch("data/" + name + ".json").then((r) => { if (!r.ok) throw new Error(name); return r.json(); });

  const MENU = [
    ["index.html", "Trang chủ"],
    ["chuong-trinh.html", "Chương trình đào tạo"],
    ["tuyen-sinh.html", "Tuyển sinh"],
    ["tin-tuc.html", "Tin tức"],
    ["hoi-dap.html", "Hỏi đáp"],
    ["lien-he.html", "Liên hệ"]
  ];
  const page = location.pathname.split("/").pop() || "index.html";

  function renderHeader(site) {
    const el = $("site-header");
    if (!el) return;
    const notice = site.notice_text
      ? `<div class="notice">${esc(site.notice_text)} ${site.notice_link ? `<a href="${esc(site.notice_link)}">${esc(site.notice_link_text || "Xem thêm")}</a>` : ""}</div>` : "";
    const links = MENU.map(([h, t]) => `<a href="${h}"${h === page ? ' aria-current="page"' : ""}>${t}</a>`).join("");
    el.innerHTML = notice +
      `<header class="top"><div class="wrap bar">
        <a class="brand" href="index.html"><span class="brand-mark">C</span><span class="brand-text"><b>CEAT</b><small>TUYỂN SINH &amp; ĐÀO TẠO</small></span></a>
        <button class="burger" id="burger" aria-label="Mở menu" aria-expanded="false" aria-controls="menu">☰</button>
        <nav class="menu" id="menu" aria-label="Menu chính">${links}<a class="btn btn-main" href="index.html#dang-ky">Đăng ký tư vấn</a></nav>
      </div></header>`;
    const menu = $("menu"), burger = $("burger");
    burger.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open);
    });
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });
  }

  function renderFooter(site) {
    const el = $("site-footer");
    if (!el) return;
    const tel = String(site.hotline || "").replace(/\s/g, "");
    el.innerHTML =
      `<footer class="site"><div class="wrap">
        <div class="foot">
          <div><h3>CEAT – Tuyển sinh và đào tạo</h3><p>${esc(site.address)}</p></div>
          <div><h3>Liên kết nhanh</h3><ul>${MENU.slice(1, 5).map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></div>
          <div><h3>Liên hệ</h3><ul>
            <li>Hotline: <a href="tel:${esc(tel)}">${esc(site.hotline)}</a></li>
            <li>Zalo: <a href="https://zalo.me/${esc(site.zalo)}" target="_blank" rel="noopener">${esc(site.zalo)}</a></li>
            <li>Email: ${esc(site.email)}</li></ul></div>
        </div>
        <p class="copy">© 2026 CEAT. Thông tin tuyển sinh và đào tạo.</p>
      </div></footer>
      <nav class="quick" aria-label="Liên hệ nhanh">
        <a href="tel:${esc(tel)}">Gọi</a>
        <a href="https://zalo.me/${esc(site.zalo)}" target="_blank" rel="noopener">Zalo</a>
        <a class="main" href="index.html#dang-ky">Đăng ký</a>
      </nav>`;
  }

  function newsHTML(n) {
    const tag = n.link ? "a" : "div", href = n.link ? ` href="${esc(n.link)}"` : "";
    return `<${tag} class="news"${href}>${n.image ? `<img src="${esc(n.image)}" alt="" loading="lazy">` : ""}<div class="body">${n.tag ? `<span class="chip">${esc(n.tag)}</span>` : ""}<h3>${esc(n.title)}</h3>${n.desc ? `<p>${esc(n.desc)}</p>` : ""}${n.date ? `<time>${esc(n.date)}</time>` : ""}</div></${tag}>`;
  }

  function cardHTML(p) {
    const meta = [["Thời gian", p.time], ["Hình thức", p.mode], ["Học phí", p.fee]].filter(([, v]) => v)
      .map(([k, v]) => `<span>${k}: <b>${esc(v)}</b></span>`).join("");
    const cta = p.link ? `<a class="more" href="${esc(p.link)}">Xem chi tiết</a>` : '<a class="more" href="index.html#dang-ky">Đăng ký tư vấn</a>';
    return `<article class="prog"><span class="chip">${p.type === "dai-han" ? "Dài hạn" : "Ngắn hạn"}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>${meta ? `<div class="meta">${meta}</div>` : ""}${cta}</article>`;
  }

  function renderHome(site, programs, intakes, news, faq) {
    if ($("stats")) $("stats").innerHTML = (site.stats || []).map((s) => `<div class="stat"><b>${esc(s.n)}</b><span>${esc(s.t)}</span></div>`).join("");
    if ($("why")) $("why").innerHTML = (site.why || []).map((w) => `<div><h3>${esc(w.t)}</h3><p>${esc(w.d)}</p></div>`).join("");
    if ($("infoPhone")) {
      $("infoPhone").textContent = "Hotline: " + site.hotline;
      $("infoAddr").textContent = "Địa chỉ: " + site.address;
      $("infoTime").textContent = "Giờ làm việc: " + site.hours;
    }
    if ($("intakeList")) $("intakeList").innerHTML = (intakes.items || []).map((i) =>
      `<li><div><b>${esc(i.name)}</b><span>${esc(i.date)}</span></div><em class="tag${i.hot ? " hot" : ""}">${i.hot ? "Sắp đủ chỗ" : "Đang nhận hồ sơ"}</em></li>`).join("");
    if ($("newsList")) $("newsList").innerHTML = (news.items || []).slice(0, 3).map(newsHTML).join("");
    if ($("newsAll")) $("newsAll").innerHTML = (news.items || []).map(newsHTML).join("");
    if ($("faqAll")) $("faqAll").innerHTML = (faq.items || []).map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
    if ($("faq")) $("faq").innerHTML = (faq.items || []).slice(0, 6).map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");

    const items = programs.items || [];
    if ($("progShort")) $("progShort").innerHTML = items.filter((p) => p.type === "ngan-han").map(cardHTML).join("");
    if ($("progLong")) $("progLong").innerHTML = items.filter((p) => p.type === "dai-han").map(cardHTML).join("");
    if ($("progList")) {
      const FILTERS = [["all", "Tất cả"], ["ngan-han", "Ngắn hạn"], ["dai-han", "Dài hạn"]];
      let cur = "all";
      const draw = () => {
        const limit = parseInt($("progList").dataset.limit || "0", 10);
        let list = items.filter((p) => cur === "all" || p.type === cur);
        if (limit) list = list.slice(0, limit);
        $("progList").innerHTML = list.map(cardHTML).join("");
        $("tabs").innerHTML = FILTERS.map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${l}</button>`).join("");
      };
      $("tabs").addEventListener("click", (e) => { const b = e.target.closest("button[data-k]"); if (b) { cur = b.dataset.k; draw(); } });
      draw();
    }
    if ($("progSelect")) $("progSelect").innerHTML = '<option value="">Chọn chương trình</option>' + items.map((p) => `<option>${esc(p.name)}</option>`).join("") + "<option>Chưa biết, cần tư vấn</option>";

    const form = $("regForm");
    if (form) form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("formMsg"), name = form.elements.name.value.trim(), phone = form.elements.phone.value.replace(/[\s.\-]/g, "");
      msg.className = "msg";
      const fail = (t, el) => { msg.textContent = t; msg.classList.add("err"); if (el) el.focus(); };
      if (!name) return fail("Vui lòng nhập họ và tên.", form.elements.name);
      if (!/^(0|\+84)\d{9}$/.test(phone)) return fail("Số điện thoại chưa đúng, ví dụ 0912345678.", form.elements.phone);
      if (!site.form_endpoint) return fail("Form chưa có địa chỉ nhận dữ liệu. Hãy điền \"Địa chỉ nhận form\" trong Pages CMS.");
      try {
        const r = await fetch(site.form_endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
        if (!r.ok) throw new Error();
        msg.textContent = "Đã gửi. CEAT sẽ liên hệ bạn trong giờ làm việc."; msg.classList.add("ok"); form.reset();
      } catch (_) { fail("Chưa gửi được. Vui lòng thử lại hoặc gọi hotline."); }
    });
  }

  Promise.all([load("site"), load("programs"), load("intakes"), load("news"), load("faq")])
    .then(([site, programs, intakes, news, faq]) => {
      renderHeader(site);
      renderFooter(site);
      renderHome(site, programs, intakes, news, faq);
    })
    .catch((err) => console.error("Không nạp được dữ liệu:", err));
})();

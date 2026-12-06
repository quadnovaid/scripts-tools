(function () {
  "use strict";

  /* Bank soal. Tanda + berarti setuju mengarah ke huruf pertama (E, N, T, J, A); tanda - ke huruf kedua. */
  var BANK = {
    EI: [
      "+Saya merasa berenergi setelah berkumpul dengan banyak orang.",
      "+Saya mudah memulai obrolan dengan orang yang baru dikenal.",
      "+Saya lebih suka mengerjakan tugas bersama tim daripada sendirian.",
      "+Saya biasanya yang mengajak teman keluar atau membuat acara.",
      "+Saya berpikir paling lancar sambil membicarakannya dengan orang lain.",
      "+Saya nyaman menjadi pusat perhatian.",
      "+Lingkaran pertemanan saya luas dan terus bertambah.",
      "+Saya cepat akrab di acara yang isinya orang asing.",
      "-Setelah seharian bersosialisasi, saya perlu waktu sendiri untuk memulihkan tenaga.",
      "-Saya lebih suka satu atau dua teman dekat daripada banyak kenalan.",
      "-Saya perlu memikirkan dulu dengan matang sebelum bicara.",
      "-Saya lebih nyaman berkirim pesan tertulis daripada menelepon.",
      "-Di keramaian saya lebih sering mengamati daripada ikut bicara.",
      "-Akhir pekan ideal saya adalah di rumah tanpa agenda sosial.",
      "-Saya cepat lelah kalau harus berbasa-basi lama.",
      "-Saya jarang memulai pembicaraan lebih dulu."
    ],
    SN: [
      "+Saya sering larut memikirkan berbagai kemungkinan dan skenario seandainya.",
      "+Saya lebih tertarik pada ide besar daripada detail teknis.",
      "+Saya suka mencari pola dan makna tersembunyi dari suatu kejadian.",
      "+Saya lebih percaya firasat ketika data belum lengkap.",
      "+Saya senang membayangkan masa depan yang belum ada.",
      "+Saya cepat bosan dengan cara lama dan ingin mencoba pendekatan baru.",
      "+Saya suka perumpamaan, analogi, dan konsep abstrak.",
      "+Pikiran saya sering melompat dari satu topik ke topik lain.",
      "-Saya lebih percaya pada hal yang bisa dilihat dan dibuktikan langsung.",
      "-Saya lebih suka instruksi yang jelas dengan langkah yang konkret.",
      "-Saya memperhatikan detail kecil yang sering terlewat orang lain.",
      "-Saya lebih nyaman memakai cara yang sudah terbukti berhasil.",
      "-Saya lebih suka membicarakan hal nyata daripada teori.",
      "-Saya belajar paling baik lewat praktik langsung.",
      "-Saya fokus pada apa yang terjadi sekarang daripada kemungkinan nanti.",
      "-Saya menilai sebuah ide dari manfaat praktisnya."
    ],
    TF: [
      "+Saat memutuskan sesuatu, saya mengutamakan logika di atas perasaan.",
      "+Saya lebih suka kejujuran apa adanya, walau terdengar tajam.",
      "+Saya mudah melihat kelemahan dalam sebuah argumen.",
      "+Menurut saya, keadilan lebih penting daripada belas kasihan.",
      "+Saya tetap tenang dan objektif ketika orang di sekitar saya emosional.",
      "+Saya lebih suka dinilai dari hasil kerja daripada dari hubungan baik.",
      "+Kritik yang membangun lebih berguna bagi saya daripada dukungan.",
      "+Saya cenderung menyelesaikan masalah dulu sebelum membahas perasaan.",
      "-Saya mudah merasakan suasana hati orang lain.",
      "-Saya sering mempertimbangkan perasaan orang sebelum mengambil keputusan.",
      "-Saya merasa bersalah kalau perkataan saya menyakiti seseorang.",
      "-Menjaga keharmonisan kelompok sering lebih penting bagi saya daripada menang debat.",
      "-Cerita sedih orang lain mudah menyentuh saya.",
      "-Saya sulit menolak permintaan tolong dari teman.",
      "-Saya menyampaikan kritik dengan sangat hati-hati.",
      "-Nilai dan empati lebih memandu saya daripada aturan formal."
    ],
    JP: [
      "+Saya suka punya jadwal dan rencana yang jelas.",
      "+Saya tenang kalau pekerjaan selesai jauh sebelum tenggat.",
      "+Saya rutin membuat daftar tugas dan mencoret yang sudah selesai.",
      "+Barang-barang saya tertata di tempatnya.",
      "+Saya tidak suka perubahan rencana mendadak.",
      "+Saya lebih suka mengambil keputusan cepat daripada menunda.",
      "+Saya merencanakan liburan sampai ke detail.",
      "+Saya tidak nyaman kalau urusan masih menggantung.",
      "-Saya bekerja paling baik saat mendekati tenggat.",
      "-Saya lebih suka membiarkan pilihan tetap terbuka selama mungkin.",
      "-Saya sering berimprovisasi daripada mengikuti rencana.",
      "-Meja atau kamar saya sering berantakan, tapi saya tahu letak barangnya.",
      "-Saya menikmati kejutan dan spontanitas.",
      "-Jadwal yang ketat membuat saya merasa terkekang.",
      "-Saya sering memulai banyak hal sekaligus dan belum tentu menyelesaikan semuanya.",
      "-Saya mudah menyesuaikan diri ketika rencana berubah."
    ],
    ID: [
      "+Saya jarang merasa khawatir berlebihan.",
      "+Saya percaya diri dengan keputusan yang sudah saya ambil.",
      "+Kritik dari orang lain tidak membuat saya terpuruk lama.",
      "+Saya tetap tenang saat keadaan tidak berjalan sesuai rencana.",
      "+Saya jarang membandingkan diri dengan orang lain.",
      "-Saya sering memikirkan ulang kesalahan yang sudah lewat.",
      "-Saya sering merasa harus menjadi lebih baik dari sekarang.",
      "-Saya mudah gelisah menjelang hal penting.",
      "-Pendapat orang tentang saya sangat memengaruhi suasana hati saya.",
      "-Saya sering ragu apakah pilihan saya sudah tepat."
    ]
  };

  var DIMS = [
    { k: "EI", cap: "Energi",               a: "E", an: "Extrovert",  b: "I", bn: "Introvert",  c: "var(--c-ei)" },
    { k: "SN", cap: "Cara melihat dunia",   a: "N", an: "Intuitif",   b: "S", bn: "Sensing",    c: "var(--c-sn)" },
    { k: "TF", cap: "Cara memutuskan",      a: "T", an: "Thinking",   b: "F", bn: "Feeling",    c: "var(--c-tf)" },
    { k: "JP", cap: "Cara mengatur hidup",  a: "J", an: "Judging",    b: "P", bn: "Perceiving", c: "var(--c-jp)" },
    { k: "ID", cap: "Identitas",            a: "A", an: "Assertive",  b: "T", bn: "Turbulent",  c: "var(--c-id)" }
  ];

  var MODES = {
    fast: { n: 5,  m: 4 },
    std:  { n: 10, m: 6 },
    full: { n: 14, m: 8 }
  };

  var LABELS = ["Sangat tidak setuju", "Tidak setuju", "Agak tidak setuju", "Netral", "Agak setuju", "Setuju", "Sangat setuju"];
  var SIZES = [52, 42, 33, 28, 33, 42, 52];

  var GROUPS = [
    { name: "Analis",     codes: ["INTJ", "INTP", "ENTJ", "ENTP"] },
    { name: "Diplomat",   codes: ["INFJ", "INFP", "ENFJ", "ENFP"] },
    { name: "Penjaga",    codes: ["ISTJ", "ISFJ", "ESTJ", "ESFJ"] },
    { name: "Penjelajah", codes: ["ISTP", "ISFP", "ESTP", "ESFP"] }
  ];

  var TYPES = {
    INTJ: { n: "Arsitek", g: "Analis", s: "Perencana strategis yang melihat gambaran besar dan menyukai sistem yang efisien. Kamu cenderung mandiri, berstandar tinggi, dan tidak puas dengan solusi setengah jadi.", p: ["Visi jangka panjang", "Mandiri dan tegas", "Menyusun strategi dengan rapi"], w: ["Bisa terkesan dingin atau terlalu kritis", "Sulit mendelegasikan pekerjaan"] },
    INTP: { n: "Ahli Logika", g: "Analis", s: "Pemikir yang penasaran dan suka membongkar cara kerja sebuah ide. Kamu betah berlama-lama dengan konsep dan teori sampai semuanya masuk akal.", p: ["Analitis dan objektif", "Kreatif dalam konsep", "Terbuka pada ide baru"], w: ["Menunda eksekusi", "Lupa urusan praktis sehari-hari"] },
    ENTJ: { n: "Komandan", g: "Analis", s: "Pemimpin tegas yang suka menyusun rencana dan menggerakkan orang menuju target. Kamu berani mengambil keputusan dan tidak takut pada tantangan besar.", p: ["Percaya diri dan efisien", "Berani mengambil keputusan", "Pandai mengorganisir orang"], w: ["Tidak sabar terhadap yang lambat", "Cenderung mendominasi"] },
    ENTP: { n: "Pendebat", g: "Analis", s: "Cepat berpikir, suka menantang gagasan, dan senang mencoba sudut pandang baru. Kamu hidup dari percakapan yang menantang dan ide yang belum pernah dicoba.", p: ["Inovatif dan luwes", "Komunikatif", "Cepat belajar"], w: ["Mudah bosan setelah tahap awal", "Suka berdebat berlebihan"] },
    INFJ: { n: "Advokat", g: "Diplomat", s: "Idealis yang tenang, peka terhadap orang lain, dan punya tujuan hidup yang kuat. Kamu sering memahami orang sebelum mereka selesai bercerita.", p: ["Empatik dan berwawasan", "Berprinsip", "Mampu memberi arahan yang tenang"], w: ["Perfeksionis", "Mudah lelah secara emosional"] },
    INFP: { n: "Mediator", g: "Diplomat", s: "Pemimpi yang setia pada nilai pribadi dan terus mencari makna. Kamu punya dunia batin yang kaya dan kepedulian yang dalam.", p: ["Empatik dan setia", "Kreatif", "Terbuka dan menerima"], w: ["Terlalu idealis", "Menarik diri saat tertekan"] },
    ENFJ: { n: "Protagonis", g: "Diplomat", s: "Karismatik dan senang melihat orang lain berkembang. Kamu pandai membaca suasana kelompok dan menyatukan orang di sekitarmu.", p: ["Hangat dan memotivasi", "Terorganisir", "Pendengar yang baik"], w: ["Terlalu memikirkan orang lain", "Sensitif terhadap kritik"] },
    ENFP: { n: "Juru Kampanye", g: "Diplomat", s: "Antusias, imajinatif, dan mudah bergaul. Kamu melihat kemungkinan di mana-mana dan menularkan semangat ke orang sekitar.", p: ["Energik dan kreatif", "Hangat dan ekspresif", "Pandai membangun hubungan"], w: ["Sulit fokus pada satu hal", "Kewalahan oleh terlalu banyak ide"] },
    ISTJ: { n: "Ahli Logistik", g: "Penjaga", s: "Teliti dan bertanggung jawab. Kamu memegang janji, menghargai fakta, dan bekerja dengan cara yang terstruktur.", p: ["Dapat diandalkan", "Rapi dan jujur", "Disiplin"], w: ["Kaku terhadap perubahan", "Sulit mengungkapkan perasaan"] },
    ISFJ: { n: "Pembela", g: "Penjaga", s: "Penyayang, setia, dan peduli pada detail. Kamu sering jadi orang yang diam-diam memastikan semua orang terurus.", p: ["Perhatian dan tekun", "Pendengar yang baik", "Setia"], w: ["Sulit berkata tidak", "Memendam keluhan"] },
    ESTJ: { n: "Eksekutif", g: "Penjaga", s: "Tegas, teratur, dan menjunjung aturan. Kamu suka sistem yang jelas dan orang yang bertanggung jawab atas bagiannya.", p: ["Pandai mengorganisir", "Lugas dan konsisten", "Berani memimpin"], w: ["Kaku", "Kurang sabar dengan cara yang berbeda"] },
    ESFJ: { n: "Konsul", g: "Penjaga", s: "Ramah dan suka menjaga keharmonisan. Kamu peka terhadap kebutuhan orang lain dan senang jadi bagian dari komunitas.", p: ["Peduli dan suportif", "Pandai bersosialisasi", "Dapat diandalkan"], w: ["Bergantung pada pengakuan", "Tidak nyaman dengan konflik"] },
    ISTP: { n: "Virtuoso", g: "Penjelajah", s: "Tenang, praktis, dan suka mengutak-atik. Kamu belajar dengan mencoba langsung dan tetap dingin saat keadaan genting.", p: ["Tangkas memecahkan masalah", "Santai saat krisis", "Mandiri"], w: ["Sulit dibaca orang lain", "Cepat bosan dengan rutinitas"] },
    ISFP: { n: "Petualang", g: "Penjelajah", s: "Lembut, artistik, dan hidup di saat ini. Kamu peka pada keindahan dan lebih suka menunjukkan nilai lewat tindakan daripada kata-kata.", p: ["Peka terhadap estetika", "Ramah dan fleksibel", "Spontan"], w: ["Menghindari konflik", "Kurang suka merencanakan jangka panjang"] },
    ESTP: { n: "Pengusaha", g: "Penjelajah", s: "Energik, berani mengambil risiko, dan jago membaca situasi. Kamu bergerak cepat dan paling hidup saat ada aksi.", p: ["Sigap dan persuasif", "Realistis", "Berani mencoba"], w: ["Impulsif", "Tidak sabar dengan teori panjang"] },
    ESFP: { n: "Penghibur", g: "Penjelajah", s: "Spontan, hangat, dan pandai mencairkan suasana. Kamu menikmati momen dan senang membuat orang lain ikut menikmatinya.", p: ["Ceria dan suka berbagi", "Praktis", "Pandai menghibur"], w: ["Mudah teralihkan", "Enggan dengan perencanaan yang membosankan"] }
  };

  var IDTEXT = {
    A: "Identitas Assertive: cenderung tenang, percaya diri, tahan menghadapi tekanan, dan tidak terlalu terpengaruh pendapat orang lain.",
    T: "Identitas Turbulent: cenderung perfeksionis, peka terhadap kritik, gigih memperbaiki diri, dan lebih mudah merasa cemas atau ragu."
  };

  var KEY = "tes16-v1";
  var st = null;
  var lock = false;
  var lastResult = null;

  function $(id) { return document.getElementById(id); }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Ambil soal acak dengan jumlah setuju-ke-A dan setuju-ke-B yang seimbang. */
  function pick(pool, count) {
    var pos = shuffle(pool.filter(function (x) { return x.charAt(0) === "+"; }));
    var neg = shuffle(pool.filter(function (x) { return x.charAt(0) === "-"; }));
    var p = Math.floor(count / 2);
    if (count % 2 && Math.random() < 0.5) p++;
    var q = count - p;
    return pos.slice(0, Math.min(p, pos.length)).concat(neg.slice(0, Math.min(q, neg.length)));
  }

  function build(mode) {
    var cfg = MODES[mode];
    var qs = [];
    ["EI", "SN", "TF", "JP"].forEach(function (k) {
      pick(BANK[k], cfg.n).forEach(function (x) { qs.push({ d: k, t: x.slice(1), s: x.charAt(0) === "+" ? 1 : -1 }); });
    });
    pick(BANK.ID, cfg.m).forEach(function (x) { qs.push({ d: "ID", t: x.slice(1), s: x.charAt(0) === "+" ? 1 : -1 }); });
    qs = shuffle(qs);
    var ans = [];
    for (var i = 0; i < qs.length; i++) ans.push(null);
    return { mode: mode, qs: qs, ans: ans, idx: 0, done: false };
  }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }

  function show(name) {
    ["intro", "quiz", "result"].forEach(function (id) { $(id).hidden = (id !== name); });
    window.scrollTo(0, 0);
  }

  /* Skala jawaban */
  var scaleEl = $("scale");
  for (var v = -3; v <= 3; v++) {
    (function (val) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dot " + (val < 0 ? "neg" : val > 0 ? "pos" : "mid");
      b.style.setProperty("--sz", SIZES[val + 3] + "px");
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      b.setAttribute("aria-label", LABELS[val + 3]);
      b.dataset.v = String(val);
      b.addEventListener("click", function () { answer(val); });
      scaleEl.appendChild(b);
    })(v);
  }

  function markSelected() {
    var cur = st.ans[st.idx];
    Array.prototype.forEach.call(scaleEl.children, function (b) {
      b.setAttribute("aria-checked", String(cur !== null && Number(b.dataset.v) === cur));
    });
  }

  function renderQ() {
    var q = st.qs[st.idx];
    $("qtext").textContent = q.t;
    $("count").textContent = (st.idx + 1) + " / " + st.qs.length;
    $("barfill").style.width = (st.idx / st.qs.length * 100) + "%";
    $("back").disabled = st.idx === 0;
    markSelected();
  }

  function answer(val) {
    if (lock || !st || $("quiz").hidden) return;
    lock = true;
    st.ans[st.idx] = val;
    save();
    markSelected();
    setTimeout(function () {
      lock = false;
      if (st.idx < st.qs.length - 1) { st.idx++; save(); renderQ(); }
      else { finish(); }
    }, 200);
  }

  function start(mode) {
    st = build(mode);
    save();
    show("quiz");
    renderQ();
  }

  /* Skor */
  function score() {
    var out = {};
    DIMS.forEach(function (d) {
      var sum = 0, cnt = 0;
      st.qs.forEach(function (q, i) {
        if (q.d === d.k && st.ans[i] !== null) { sum += st.ans[i] * q.s; cnt++; }
      });
      var pctA = cnt ? Math.round(50 + 50 * sum / (3 * cnt)) : 50;
      out[d.k] = { pctA: pctA, letter: pctA > 50 ? d.a : d.b, close: Math.abs(pctA - 50) <= 8 };
    });
    return out;
  }

  function typeBody(code) {
    var t = TYPES[code];
    var li = function (arr) { return "<ul>" + arr.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; };
    return "<p>" + t.s + "</p><div class=\"two\"><div><h4>Kekuatan</h4>" + li(t.p) + "</div><div><h4>Perlu diwaspadai</h4>" + li(t.w) + "</div></div>";
  }

  function finish() {
    st.done = true;
    save();
    renderResult();
    show("result");
  }

  function renderResult() {
    var sc = score();
    var code = sc.EI.letter + sc.SN.letter + sc.TF.letter + sc.JP.letter;
    var idl = sc.ID.letter;
    var t = TYPES[code];
    lastResult = { code: code, idl: idl, sc: sc };

    $("r-group").textContent = "Kelompok " + t.g;
    var colors = ["var(--c-ei)", "var(--c-sn)", "var(--c-tf)", "var(--c-jp)"];
    var html = code.split("").map(function (ch, i) { return "<span style=\"color:" + colors[i] + "\">" + ch + "</span>"; }).join("");
    $("r-code").innerHTML = html + "<span class=\"idl\">-" + idl + "</span>";
    $("r-name").textContent = t.n;

    var bars = "";
    DIMS.forEach(function (d) {
      var r = sc[d.k];
      var pa = r.pctA, pb = 100 - r.pctA;
      var winA = r.letter === d.a;
      bars += "<div class=\"row\" style=\"--c:" + d.c + "\"><div class=\"cap\">" + d.cap + "</div>" +
        "<div class=\"rl\"><span class=\"" + (winA ? "win" : "") + "\">" + d.a + " · " + d.an + " " + pa + "%</span>" +
        "<span class=\"" + (winA ? "" : "win") + "\">" + d.bn + " · " + d.b + " " + pb + "%</span></div>" +
        "<div class=\"track\"><i style=\"width:" + pa + "%\"></i></div>" +
        (r.close ? "<p class=\"close\">Skor tipis di dimensi ini. Bisa berbeda kalau kamu mengulang tes.</p>" : "") + "</div>";
    });
    $("bars").innerHTML = bars;
    $("idnote").textContent = IDTEXT[idl];

    $("main-desc").innerHTML = typeBody(code);

    var map = "";
    GROUPS.forEach(function (g) {
      map += "<h4 class=\"grp-cap\">" + g.name + "</h4><div class=\"grp-row\">";
      g.codes.forEach(function (c) {
        map += "<button class=\"chip" + (c === code ? " me" : "") + "\" data-code=\"" + c + "\" aria-label=\"" + c + " " + TYPES[c].n + (c === code ? ", tipemu" : "") + "\">" + c + "</button>";
      });
      map += "</div>";
    });
    $("map").innerHTML = map;
    $("other").hidden = true;
    $("copybox").hidden = true;
  }

  $("map").addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    var c = b.dataset.code;
    Array.prototype.forEach.call($("map").querySelectorAll(".chip"), function (x) { x.classList.toggle("on", x === b); });
    var t = TYPES[c];
    $("other").innerHTML = "<h3>" + c + " · " + t.n + "</h3><p class=\"grp\">Kelompok " + t.g + "</p>" + typeBody(c);
    $("other").hidden = false;
  });

  /* Salin hasil */
  $("copy").addEventListener("click", function () {
    if (!lastResult) return;
    var r = lastResult;
    var lines = ["Hasil tes kepribadianku: " + r.code + "-" + r.idl + " (" + TYPES[r.code].n + ")"];
    DIMS.forEach(function (d) {
      lines.push(d.an + " " + r.sc[d.k].pctA + "% · " + d.bn + " " + (100 - r.sc[d.k].pctA) + "%");
    });
    var text = lines.join("\n");
    var btn = $("copy");
    function fallback() {
      var box = $("copybox");
      box.value = text; box.hidden = false; box.focus(); box.select();
    }
    try {
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = "Tersalin";
        setTimeout(function () { btn.textContent = "Salin hasil"; }, 1600);
      }, fallback);
    } catch (e) { fallback(); }
  });

  $("again").addEventListener("click", function () { start(st.mode); });
  $("home").addEventListener("click", function () { refreshIntro(); show("intro"); });
  $("back").addEventListener("click", function () { if (st && st.idx > 0 && !lock) { st.idx--; save(); renderQ(); } });
  $("quit").addEventListener("click", function () { refreshIntro(); show("intro"); });

  Array.prototype.forEach.call(document.querySelectorAll(".mode"), function (b) {
    b.addEventListener("click", function () { start(b.dataset.mode); });
  });

  function refreshIntro() {
    var s = load();
    var rb = $("resume");
    if (s && s.qs && s.qs.length) {
      st = s;
      if (s.done) { rb.textContent = "Lihat hasil terakhir"; }
      else if (s.idx > 0) { rb.textContent = "Lanjutkan tes (" + (s.idx + 1) + " dari " + s.qs.length + ")"; }
      else { rb.hidden = true; return; }
      rb.hidden = false;
    } else { rb.hidden = true; }
  }

  $("resume").addEventListener("click", function () {
    if (!st) return;
    if (st.done) { renderResult(); show("result"); }
    else { show("quiz"); renderQ(); }
  });

  document.addEventListener("keydown", function (e) {
    if ($("quiz").hidden) return;
    if (e.key >= "1" && e.key <= "7") { answer(Number(e.key) - 4); }
    else if (e.key === "ArrowLeft") { $("back").click(); }
  });

  refreshIntro();
})();

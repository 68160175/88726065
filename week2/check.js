// ตัวตรวจแบบฝึกหัดท้าทาย สัปดาห์ที่ 2 ไม่ต้องแก้ไฟล์นี้ และไม่ต้องเข้าใจโค้ดข้างใน
window.addEventListener("load", function () {
  var passed = 0;
  var failed = 0;

  function check(label, ok, hint) {
    if (ok) {
      passed++;
      console.log("PASS", label);
    } else {
      failed++;
      console.log("FAIL", label, hint || "");
    }
  }

  function norm(text) {
    return text.replace(/\s+/g, " ").replace(/\s*:\s*/g, ": ").trim();
  }

  function sameList(actual, expected) {
    return JSON.stringify(actual) === JSON.stringify(expected);
  }

  function texts(root, selector) {
    return Array.from(root.querySelectorAll(selector)).map(function (el) {
      return norm(el.textContent);
    });
  }

  // หา section ตาม id ถ้าไม่พบให้รายงาน FAIL หนึ่งบรรทัดแล้วข้ามข้อนั้น
  function inSection(id, fn) {
    var el = document.getElementById(id);
    if (!el) {
      check(id.toUpperCase(), false, 'ไม่พบ element ที่มี id="' + id + '"');
      return;
    }
    fn(el);
  }

  // ตั้งค่าช่องกรอกตาม name แล้วถามเบราว์เซอร์ว่าฟอร์มผ่าน validation หรือไม่ จากนั้นคืนค่าเดิมของทุกช่อง
  function formValid(form, values) {
    var fields = Array.from(form.elements);
    var saved = fields.map(function (f) { return [f.value, f.checked]; });
    fields.forEach(function (f) {
      if (f.name && Object.prototype.hasOwnProperty.call(values, f.name)) {
        if (f.type === "checkbox") {
          f.checked = values[f.name];
        } else {
          f.value = values[f.name];
        }
      }
    });
    var result = form.checkValidity();
    fields.forEach(function (f, i) {
      f.value = saved[i][0];
      f.checked = saved[i][1];
    });
    return result;
  }

  function allLabelled(el) {
    var fields = Array.from(el.querySelectorAll("input, select, textarea")).filter(function (f) {
      return f.type !== "hidden" && f.type !== "submit" && f.type !== "button";
    });
    return fields.length > 0 && fields.every(function (f) { return f.labels && f.labels.length >= 1; });
  }

  function headingJumps(root) {
    var last = 0;
    var jumps = 0;
    Array.from(root.querySelectorAll("h1, h2, h3, h4, h5, h6")).forEach(function (h) {
      var level = Number(h.tagName.charAt(1));
      if (last !== 0 && level > last + 1) {
        jumps++;
      }
      last = level;
    });
    return jumps;
  }

  function buttonName(b) {
    return (b.getAttribute("aria-label") || b.textContent || "").trim();
  }

  // ---------- A1 โครงหน้าด้วย semantic element ----------
  inSection("a1", function (el) {
    check("A1 ไม่มี div", el.querySelectorAll("div").length === 0, "ใช้ semantic element แทน <div> ทั้งหมด");
    check("A1 header > nav มีลิงก์สามตัว", el.querySelectorAll("header nav a").length === 3, "ต้องมี <header> ที่มี <nav> และ <a> สามตัว");
    check("A1 main > article", !!el.querySelector("main article h2") && el.querySelectorAll("main article p").length >= 1, "ต้องมี <main> ที่มี <article> ซึ่งมี <h2> และ <p>");
    check("A1 aside", !!el.querySelector("aside p"), "ต้องมี <aside> ที่มี <p>");
    check("A1 footer ลิขสิทธิ์", /©/.test((el.querySelector("footer") || { textContent: "" }).textContent), "ต้องมี <footer> ที่มีสัญลักษณ์ © (เขียนด้วย &copy;)");
    check("A1 main เพียงหนึ่งตัวทั้งหน้า", document.querySelectorAll("main").length === 1, "ทั้งหน้าต้องมี <main> เพียงหนึ่งตัว");
  });

  // ---------- A2 เลือก element ตามความหมาย ----------
  inSection("a2", function (el) {
    var expected = ["ก: nav", "ข: footer", "ค: aside", "ง: article", "จ: section", "ฉ: main"];
    check("A2 เลือก element", sameList(texts(el, "ul > li"), expected), "ต้องมี <li> หกตัวรูปแบบ ก: ชื่อ tag เรียงตามลำดับ ก ถึง ฉ");
  });

  // ---------- A3 ฟอร์มเข้าสู่ระบบ ----------
  inSection("a3", function (el) {
    var form = el.querySelector("form");
    var email = el.querySelector('input[type="email"]');
    var pwd = el.querySelector('input[type="password"]');
    check("A3 form", !!form && form.getAttribute("action") === "/login" && form.method === "post", 'ต้องมี <form action="/login" method="POST">');
    check("A3 label เชื่อมกับ input", !!form && allLabelled(form) && form.querySelectorAll("input").length === 2, "ฟอร์มมี input สองช่อง และแต่ละช่องต้องมี <label for> ที่ตรงกับ id");
    check("A3 name", !!email && !!pwd && email.name !== "" && pwd.name !== "" && email.name !== pwd.name, "ทั้งสองช่องต้องมี name ที่ไม่ซ้ำกัน");
    check("A3 ปุ่มส่ง", !!form && !!form.querySelector('button[type="submit"]'), 'ต้องมี <button type="submit">');
    if (form && email && pwd) {
      var e = email.name;
      var p = pwd.name;
      var ok = {};
      ok[e] = "a@b.com";
      ok[p] = "12345678";
      check("A3 ข้อมูลถูกผ่านได้", formValid(form, ok), "อีเมลที่ถูกต้องกับรหัสผ่าน 8 ตัวต้องผ่าน");
      var noEmail = {};
      noEmail[e] = "";
      noEmail[p] = "12345678";
      check("A3 อีเมลว่างต้องไม่ผ่าน", !formValid(form, noEmail), "ใส่ required ให้ช่องอีเมล");
      var noPwd = {};
      noPwd[e] = "a@b.com";
      noPwd[p] = "";
      check("A3 รหัสผ่านว่างต้องไม่ผ่าน", !formValid(form, noPwd), "ใส่ required ให้ช่องรหัสผ่าน");
      check("A3 minlength ของรหัสผ่าน", Number(pwd.getAttribute("minlength")) === 8, "ใส่ minlength=\"8\" ให้ช่องรหัสผ่าน");
      var badMail = {};
      badMail[e] = "ab";
      badMail[p] = "12345678";
      check("A3 อีเมลผิดรูปแบบต้องไม่ผ่าน", !formValid(form, badMail), 'ช่องอีเมลต้องใช้ type="email"');
    }
  });

  // ---------- A4 radio ในกลุ่ม ----------
  inSection("a4", function (el) {
    var radios = Array.from(el.querySelectorAll('input[type="radio"]'));
    var legend = el.querySelector("fieldset > legend");
    var values = radios.map(function (r) { return r.value; });
    check("A4 fieldset และ legend", !!legend && legend.textContent.trim().length > 0, "ต้องมี <fieldset> ที่มี <legend> ที่มีข้อความ");
    check("A4 radio สามตัวอยู่ใน fieldset", radios.length === 3 && radios.every(function (r) { return !!r.closest("fieldset"); }), "ต้องมี radio สามตัวใน <fieldset>");
    check("A4 name เดียวกัน", radios.length === 3 && radios.every(function (r) { return r.name !== "" && r.name === radios[0].name; }), "radio ทุกตัวต้องมี name เดียวกันและไม่ว่าง");
    check("A4 value ไม่ซ้ำและไม่ว่าง", radios.length === 3 && values.every(function (v) { return v !== "" && v !== "on"; }) && new Set(values).size === 3, "radio แต่ละตัวต้องมี value ที่ต่างกัน");
    check("A4 label", radios.length === 3 && radios.every(function (r) { return r.labels.length === 1 && r.labels[0].textContent.trim() !== ""; }), "radio แต่ละตัวต้องมี <label for> ของตัวเอง");
  });

  // ---------- A5 select และ textarea ----------
  inSection("a5", function (el) {
    var select = el.querySelector("select");
    var area = el.querySelector("textarea");
    var options = select ? Array.from(select.options) : [];
    var optionValues = options.map(function (o) { return o.value; });
    check("A5 select", !!select && select.name !== "" && select.labels.length === 1, "ต้องมี <select> ที่มี name และ label");
    check("A5 option สามตัวขึ้นไป", options.length >= 3 && new Set(optionValues).size === options.length && options.every(function (o) { return o.getAttribute("value") !== null && o.value !== ""; }), "ต้องมี <option> อย่างน้อยสามตัวที่มี value ไม่ซ้ำกันและไม่ว่าง");
    check("A5 textarea", !!area && area.name !== "" && area.labels.length === 1 && area.getAttribute("rows") === "5", 'ต้องมี <textarea rows="5"> ที่มี name และ label');
  });

  // ---------- A6 id กับ name ----------
  inSection("a6", function (el) {
    var form = el.querySelector("form");
    var kw = document.getElementById("kw");
    var nick = document.getElementById("nick");
    var sort = document.getElementById("sort");
    var query = null;
    if (form && kw && nick && sort) {
      var savedKw = kw.value;
      var savedNick = nick.value;
      var savedSort = sort.selectedIndex;
      kw.value = "cat";
      nick.value = "bob";
      sort.selectedIndex = 0;
      query = new URLSearchParams(new FormData(form)).toString();
      kw.value = savedKw;
      nick.value = savedNick;
      sort.selectedIndex = savedSort;
    }
    check("A6 วางฟอร์มตามโจทย์", query === "q=cat&sort=new", "ต้องวางโค้ดฟอร์มจากโจทย์ไว้ใน section นี้โดยไม่แก้ไข");
    var lis = Array.from(el.querySelectorAll("ul > li")).map(function (li) { return norm(li.textContent); });
    check("A6 คำตอบ", sameList(lis, ["query string: q=cat&sort=new", "id ของช่องที่ไม่ถูกส่ง: nick"]), "ต้องมี <ul> ที่มี <li> สองตัวตามรูปแบบในโจทย์");
  });

  // ---------- B1 ช่องเบอร์โทรศัพท์ ----------
  inSection("b1", function (el) {
    var form = el.querySelector("form");
    var phone = el.querySelector('input[type="tel"]');
    check("B1 ช่องเบอร์โทร", !!phone && phone.name !== "" && phone.labels.length === 1 && phone.required, 'ต้องมี <input type="tel"> ที่มี name, label และ required');
    check("B1 maxlength และ placeholder", !!phone && phone.getAttribute("maxlength") === "10" && phone.placeholder.trim() !== "", 'ต้องมี maxlength="10" และ placeholder');
    if (form && phone) {
      var n = phone.name;
      function valid(v) {
        var o = {};
        o[n] = v;
        return formValid(form, o);
      }
      check("B1 เบอร์ถูกต้องผ่าน", valid("0812345678"), "0812345678 ต้องผ่าน");
      check("B1 สั้นไปไม่ผ่าน", !valid("081234"), "081234 ต้องไม่ผ่าน");
      check("B1 ไม่ขึ้นต้นด้วย 0 ไม่ผ่าน", !valid("1812345678"), "1812345678 ต้องไม่ผ่าน");
      check("B1 มีตัวอักษรไม่ผ่าน", !valid("08123abcde"), "08123abcde ต้องไม่ผ่าน");
      check("B1 ว่างไม่ผ่าน", !valid(""), "ช่องว่างต้องไม่ผ่าน");
    } else {
      check("B1 ต้องมี form", false, "ต้องครอบด้วย <form>");
    }
  });

  // ---------- B2 อายุและรหัสไปรษณีย์ ----------
  inSection("b2", function (el) {
    var form = el.querySelector("form");
    var age = el.querySelector('input[name="age"]');
    var zip = el.querySelector('input[name="zip"]');
    check("B2 ช่อง age", !!age && age.type === "number" && age.required && age.labels.length === 1, 'ต้องมี <input type="number" name="age" required> ที่มี label');
    check("B2 ช่อง zip", !!zip && zip.required && zip.labels.length === 1 && zip.getAttribute("maxlength") === "5", 'ต้องมี <input name="zip" required maxlength="5"> ที่มี label');
    if (form && age && zip) {
      function valid(a, z) {
        return formValid(form, { age: a, zip: z });
      }
      check("B2 ข้อมูลถูกต้องผ่าน", valid("25", "20131"), "25 กับ 20131 ต้องผ่าน");
      check("B2 อายุ 0 ไม่ผ่าน", !valid("0", "20131"), "อายุ 0 ต้องไม่ผ่าน (ต่ำสุด 1)");
      check("B2 อายุ 121 ไม่ผ่าน", !valid("121", "20131"), "อายุ 121 ต้องไม่ผ่าน (สูงสุด 120)");
      check("B2 อายุ 120 ผ่าน", valid("120", "20131"), "อายุ 120 ต้องผ่าน");
      check("B2 zip สี่หลักไม่ผ่าน", !valid("25", "2013"), "2013 ต้องไม่ผ่าน");
      check("B2 zip มีตัวอักษรไม่ผ่าน", !valid("25", "2013a"), "2013a ต้องไม่ผ่าน");
    } else {
      check("B2 ต้องมี form", false, "ต้องครอบด้วย <form>");
    }
  });

  // ---------- B3 ตารางราคาสินค้า ----------
  inSection("b3", function (el) {
    var table = el.querySelector("table");
    var heads = table ? Array.from(table.querySelectorAll("thead th")) : [];
    var rows = table ? Array.from(table.querySelectorAll("tbody tr")) : [];
    var foot = table ? table.querySelector("tfoot tr") : null;
    check("B3 caption", !!table && !!table.querySelector("caption") && table.querySelector("caption").textContent.trim() !== "", "ต้องมี <caption> ที่มีข้อความ");
    check("B3 หัวตาราง", heads.length === 3 && heads.every(function (h) { return h.getAttribute("scope") === "col"; }) && sameList(heads.map(function (h) { return h.textContent.trim(); }), ["ชื่อสินค้า", "ราคา (บาท)", "สถานะ"]), 'ต้องมี <th scope="col"> สามตัวใน <thead> ข้อความตามโจทย์');
    check("B3 แถวข้อมูล", rows.length === 3 && rows.every(function (r) { return r.querySelectorAll("td").length === 3; }), "ต้องมี <tbody> ที่มี <tr> สามแถว แต่ละแถวมี <td> สามตัว");
    check("B3 ข้อมูลตรงโจทย์", rows.length === 3 && sameList(rows.map(function (r) { return Array.from(r.children).map(function (c) { return c.textContent.trim(); }).join("|"); }), ["เสื้อยืด|250|พร้อมส่ง", "กางเกงยีนส์|590|สินค้าหมด", "หมวก|120|พร้อมส่ง"]), "ข้อมูลแต่ละแถวต้องตรงตามโจทย์");
    check("B3 tfoot ผลรวม", !!foot && /960/.test(foot.textContent), "ต้องมี <tfoot> ที่มีแถวผลรวมราคา 960");
  });

  // ---------- B4 แก้หน้าที่มีปัญหา accessibility ----------
  inSection("b4", function (el) {
    var inputs = Array.from(el.querySelectorAll("input"));
    check("B4 หัวข้อไม่ข้ามระดับ", headingJumps(el) === 0 && el.querySelectorAll("h2, h3").length === 2, "หัวข้อต้องเรียงต่อเนื่อง h2 แล้ว h3");
    check("B4 รูปมี alt", el.querySelectorAll("img").length === 1 && (el.querySelector("img").getAttribute("alt") || "").trim().length >= 3, "ใส่ alt ให้ <img>");
    check("B4 input มี label", inputs.length === 2 && inputs.every(function (i) { return i.labels.length === 1; }), "input ทั้งสองช่องต้องมี <label for>");
    check("B4 ใช้ button แทน div", el.querySelectorAll("div").length === 0 && el.querySelectorAll("[onclick]").length === 0 && !!el.querySelector("button"), "เปลี่ยน <div onclick> เป็น <button>");
  });

  // ---------- B5 ARIA ----------
  inSection("b5", function (el) {
    var buttons = Array.from(el.querySelectorAll("button"));
    var names = buttons.map(buttonName);
    var hidden = el.querySelector('[aria-hidden="true"]');
    check("B5 ปุ่มสามปุ่มมีชื่อ", buttons.length === 3 && names.every(function (n) { return n.length >= 2; }) && new Set(names).size === 3, "ต้องมี <button> สามปุ่ม แต่ละปุ่มมี aria-label ที่ต่างกัน");
    check("B5 aria-label ใช้กับปุ่มไอคอน", buttons.length === 3 && buttons.every(function (b) { return b.hasAttribute("aria-label"); }), "ทุกปุ่มต้องมี aria-label");
    check("B5 ซ่อนไอคอนตกแต่ง", !!hidden && hidden.tagName === "SPAN" && !hidden.closest("button") && hidden.textContent.trim() !== "", 'ต้องมี <span aria-hidden="true"> ที่มีสัญลักษณ์ตกแต่ง อยู่นอกปุ่ม');
    check("B5 role alert", !!el.querySelector('[role="alert"]') && el.querySelector('[role="alert"]').textContent.trim() !== "", 'ต้องมี element ที่มี role="alert" และมีข้อความ');
    check("B5 ไม่ใช้ role button กับ div", el.querySelectorAll('div[role="button"]').length === 0, "ใช้ <button> จริง ไม่ใช้ div ที่ใส่ role");
  });

  // ---------- B6 ลำดับโฟกัสด้วยคีย์บอร์ด ----------
  inSection("b6", function (el) {
    var tabbed = Array.from(el.querySelectorAll("[tabindex]")).filter(function (n) { return Number(n.getAttribute("tabindex")) > 0; });
    var name = document.getElementById("b6-name");
    var mail = document.getElementById("b6-email");
    var send = document.getElementById("b6-send");
    var before = function (a, b) { return !!a && !!b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0; };
    check("B6 ไม่ใช้ tabindex ค่าบวก", tabbed.length === 0, "ลบ tabindex ที่เป็นเลขบวกออก");
    check("B6 ลำดับใน HTML", before(name, mail) && before(mail, send), "เรียง element ในไฟล์เป็น b6-name, b6-email, b6-send");
    check("B6 label ยังอยู่ครบ", !!name && !!mail && name.labels.length === 1 && mail.labels.length === 1, "label ของช่องกรอกต้องไม่หาย");
  });

  // ---------- C1 ฟอร์มสมัครกิจกรรม ----------
  inSection("c1", function (el) {
    var form = el.querySelector("form");
    var radios = Array.from(el.querySelectorAll('input[type="radio"][name="gender"]'));
    var select = el.querySelector('select[name="faculty"]');
    var area = el.querySelector('textarea[name="comment"]');
    check("C1 form", !!form && form.getAttribute("action") === "/register" && form.method === "post", 'ต้องมี <form action="/register" method="POST">');
    check("C1 ทุกช่องมี label", !!form && allLabelled(form), "ทุกช่องต้องมี <label for> ที่ตรงกับ id");
    check("C1 gender", radios.length >= 2 && !!radios[0].closest("fieldset") && !!radios[0].closest("fieldset").querySelector("legend"), "radio name=gender ต้องอยู่ใน <fieldset> ที่มี <legend>");
    check("C1 faculty", !!select && select.options.length >= 3, "ต้องมี <select name=\"faculty\"> ที่มีอย่างน้อยสาม option");
    check("C1 comment", !!area && area.getAttribute("maxlength") === "200", 'ต้องมี <textarea name="comment" maxlength="200">');
    check("C1 วันเกิดและปุ่มส่ง", !!el.querySelector('input[type="date"][name="birthdate"]') && !!el.querySelector('button[type="submit"]'), 'ต้องมี <input type="date" name="birthdate"> และ <button type="submit">');
    if (form) {
      var base = { fullname: "สมชาย ใจดี", email: "a@b.com", studentid: "64123456", terms: true };
      function with_(changes) {
        var o = {};
        Object.keys(base).forEach(function (k) { o[k] = base[k]; });
        Object.keys(changes).forEach(function (k) { o[k] = changes[k]; });
        return formValid(form, o);
      }
      check("C1 ข้อมูลครบผ่าน", with_({}), "ข้อมูลที่ถูกต้องทั้งหมดต้องผ่าน");
      check("C1 ชื่อว่างไม่ผ่าน", !with_({ fullname: "" }), "fullname ต้อง required");
      check("C1 อีเมลผิดไม่ผ่าน", !with_({ email: "abc" }), "email ต้องเป็น type=\"email\" และ required");
      check("C1 รหัสนิสิตเจ็ดหลักไม่ผ่าน", !with_({ studentid: "1234567" }), "studentid ต้องเป็นตัวเลข 8 หลักพอดี");
      check("C1 รหัสนิสิตมีตัวอักษรไม่ผ่าน", !with_({ studentid: "1234567a" }), "studentid ต้องเป็นตัวเลขล้วน");
      check("C1 ไม่ติ๊กเงื่อนไขไม่ผ่าน", !with_({ terms: false }), "checkbox name=terms ต้อง required");
    }
  });

  // ---------- C2 datalist และอัปโหลดไฟล์ ----------
  inSection("c2", function (el) {
    var input = el.querySelector("input[list]");
    var list = input ? document.getElementById(input.getAttribute("list")) : null;
    var forms = Array.from(el.querySelectorAll("form"));
    var upload = forms.filter(function (f) { return f.querySelector('input[type="file"]'); })[0];
    var files = upload ? Array.from(upload.querySelectorAll('input[type="file"]')) : [];
    check("C2 input ผูกกับ datalist", !!input && !!list && list.tagName === "DATALIST" && input.labels.length === 1, "ต้องมี <input list> ที่ชี้ไป <datalist> ที่มี id ตรงกัน และมี label");
    check("C2 datalist สี่ตัวเลือก", !!list && list.querySelectorAll("option").length >= 4, "ต้องมี <option> อย่างน้อยสี่ตัว");
    check("C2 enctype", !!upload && upload.getAttribute("enctype") === "multipart/form-data" && upload.method === "post", 'ฟอร์มอัปโหลดต้องมี method="POST" และ enctype="multipart/form-data"');
    check("C2 ไฟล์สองช่อง", files.length === 2 && files.every(function (f) { return f.name !== "" && f.labels.length === 1; }), "ต้องมี <input type=\"file\"> สองช่อง ที่มี name และ label");
    check("C2 accept และ multiple", files.length === 2 && /image\/png/.test(files[0].getAttribute("accept") || "") && files[1].multiple, "ช่องแรกต้องมี accept ที่รวม image/png ช่องที่สองต้องมี multiple");
  });

  // ---------- C3 ตารางเรียน ----------
  inSection("c3", function (el) {
    var table = el.querySelector("table");
    var heads = table ? Array.from(table.querySelectorAll("thead th")) : [];
    var rows = table ? Array.from(table.querySelectorAll("tbody tr")) : [];
    var foot = table ? table.querySelector("tfoot tr") : null;
    check("C3 caption", !!table && !!table.querySelector("caption") && table.querySelector("caption").textContent.trim() !== "", "ต้องมี <caption>");
    check("C3 หัวตาราง", heads.length === 4 && heads.every(function (h) { return h.getAttribute("scope") === "col"; }) && sameList(heads.map(function (h) { return h.textContent.trim(); }), ["วิชา", "วัน", "เวลา", "หน่วยกิต"]), 'ต้องมี <th scope="col"> สี่ตัวตามโจทย์');
    check("C3 แถวข้อมูล", rows.length === 4 && sameList(rows.map(function (r) { return Array.from(r.children).map(function (c) { return c.textContent.trim(); }).join("|"); }), ["Web Development|จันทร์|09:00-12:00|3", "Database|อังคาร|13:00-16:00|3", "Networks|พุธ|09:00-12:00|3", "Lab ภาษาอังกฤษ|ศุกร์|13:00-14:00|1"]), "ข้อมูลสี่แถวต้องตรงตามโจทย์");
    check("C3 tfoot รวมหน่วยกิต", !!foot && foot.lastElementChild.textContent.trim() === "10", "ต้องมี <tfoot> ที่เซลล์สุดท้ายเป็นผลรวม 10");
  });

  // ---------- C4 หน้าบล็อก ----------
  inSection("c4", function (el) {
    var form = el.querySelector("form");
    check("C4 โครงหน้า", !!el.querySelector("header nav a") && !!el.querySelector("article") && !!el.querySelector("aside") && !!el.querySelector("footer"), "ต้องมี header ที่มี nav, article, aside และ footer");
    check("C4 ไม่มี main เพิ่ม", el.querySelectorAll("main").length === 0 && document.querySelectorAll("main").length === 1, "ห้ามมี <main> ใน section นี้ เพราะทั้งหน้ามีได้เพียงหนึ่งตัว (มีแล้วที่ข้อ A1)");
    check("C4 หัวข้อ", headingJumps(el) === 0 && Array.from(el.querySelectorAll("h2, h3")).map(function (h) { return h.tagName; }).join() === "H2,H3", "หัวข้อต้องเป็น h2 แล้วตามด้วย h3 หนึ่งตัวพอดี");
    check("C4 รูป", el.querySelectorAll("img").length === 1 && (el.querySelector("img").getAttribute("alt") || "").trim().length >= 5, "ต้องมี <img> หนึ่งรูปที่มี alt อย่างน้อย 5 ตัวอักษร");
    check("C4 ฟอร์มความคิดเห็น", !!form && !!form.querySelector("textarea") && allLabelled(form) && !!form.querySelector('button[type="submit"]'), "ต้องมี <form> ที่มี <textarea> มี label และปุ่มส่ง");
    check("C4 ฟอร์มอยู่ใน article", !!form && !!form.closest("article"), "ฟอร์มความคิดเห็นต้องอยู่ใน <article>");
  });

  // ---------- D1 แก้หน้าเข้าสู่ระบบ ----------
  inSection("d1", function (el) {
    var form = el.querySelector("form");
    var email = el.querySelector('input[type="email"]');
    var pwd = el.querySelector('input[type="password"]');
    check("D1 ไม่เหลือ div", el.querySelectorAll("div").length === 0, "แทน <div> ด้วย element ที่มีความหมายทั้งหมด");
    check("D1 header nav footer", !!el.querySelector("header nav a") && !!el.querySelector("footer"), "ต้องมี <header> ที่มี <nav> และ <footer>");
    check("D1 form", !!form && form.method === "post", 'ฟอร์มต้องมี method="POST"');
    check("D1 label และ name", !!form && allLabelled(form) && Array.from(form.querySelectorAll("input")).every(function (i) { return i.name !== ""; }), "ทุกช่องต้องมี label และ name");
    check("D1 email", !!email && email.required, 'ช่องอีเมลต้องเป็น type="email" และ required');
    check("D1 password", !!pwd && pwd.required && Number(pwd.getAttribute("minlength")) >= 8, "ช่องรหัสผ่านต้อง required และ minlength อย่างน้อย 8");
    check("D1 ปุ่มและรูป", !!el.querySelector('form button[type="submit"]') && el.querySelectorAll("[onclick]").length === 0 && el.querySelectorAll("img").length === 1 && (el.querySelector("img").getAttribute("alt") || "").trim().length >= 3, "เปลี่ยน <div onclick> เป็นปุ่ม submit และใส่ alt ให้รูป");
  });

  // ---------- D2 ตารางเปรียบเทียบแผนสมาชิก ----------
  inSection("d2", function (el) {
    var table = el.querySelector("table");
    var headRow = table ? table.querySelector("thead tr") : null;
    var bodyRows = table ? Array.from(table.querySelectorAll("tbody tr")) : [];
    var foot = table ? table.querySelector("tfoot tr") : null;
    check("D2 caption", !!table && !!table.querySelector("caption"), "ต้องมี <caption>");
    check("D2 หัวคอลัมน์", !!headRow && headRow.children.length === 4 && sameList(Array.from(headRow.children).slice(1).map(function (c) { return c.textContent.trim(); }), ["ฟรี", "พื้นฐาน", "โปร"]) && Array.from(headRow.children).slice(1).every(function (c) { return c.tagName === "TH" && c.getAttribute("scope") === "col"; }), 'ใน <thead> เซลล์แรกเว้นว่าง แล้วตามด้วย <th scope="col"> สามตัว ฟรี พื้นฐาน โปร');
    check("D2 หัวแถว", bodyRows.length === 3 && bodyRows.every(function (r) { return r.firstElementChild.tagName === "TH" && r.firstElementChild.getAttribute("scope") === "row" && r.querySelectorAll("td").length === 3; }), 'ทุกแถวใน <tbody> ต้องขึ้นต้นด้วย <th scope="row"> ตามด้วย <td> สามตัว');
    check("D2 ข้อมูลตรงโจทย์", bodyRows.length === 3 && sameList(bodyRows.map(function (r) { return Array.from(r.children).map(function (c) { return c.textContent.trim(); }).join("|"); }), ["พื้นที่เก็บข้อมูล|1 GB|10 GB|100 GB", "จำนวนผู้ใช้|1|5|ไม่จำกัด", "ซัพพอร์ต|อีเมล|อีเมล|โทรศัพท์"]), "ข้อมูลสามแถวต้องตรงตามโจทย์");
    check("D2 tfoot ราคา", !!foot && foot.firstElementChild.tagName === "TH" && foot.firstElementChild.getAttribute("scope") === "row" && sameList(Array.from(foot.children).map(function (c) { return c.textContent.trim(); }), ["ราคาต่อเดือน (บาท)", "0", "99", "199"]), 'ต้องมี <tfoot> แถวราคา ขึ้นต้นด้วย <th scope="row">');
  });

  // ---------- D3 ฟอร์มที่ผ่านตามตารางตัวอย่าง ----------
  inSection("d3", function (el) {
    var form = el.querySelector("form");
    check("D3 form และ label", !!form && allLabelled(form), "ต้องมี <form> ที่ทุกช่องมี label");
    var cases = [
      ["username", ["abc1", "abcdefghijkl", "A1b2"], ["abc", "abcdefghijklm", "ab cd", "ab_cd", ""]],
      ["code", ["AB123", "ZZ000"], ["ab123", "AB12", "AB1234", "A1234", ""]],
      ["email", ["a@b.com"], ["a", "a@", ""]],
      ["nickname", ["", "สมชาย", "x"], []]
    ];
    var base = { username: "abc1", code: "AB123", email: "a@b.com", nickname: "" };
    cases.forEach(function (c) {
      var field = c[0];
      check("D3 มีช่อง " + field, !!el.querySelector('[name="' + field + '"]'), 'ต้องมีช่องที่ name="' + field + '"');
      if (!form) {
        return;
      }
      var goodOk = c[1].every(function (v) {
        var o = {};
        Object.keys(base).forEach(function (k) { o[k] = base[k]; });
        o[field] = v;
        return formValid(form, o);
      });
      var badOk = c[2].every(function (v) {
        var o = {};
        Object.keys(base).forEach(function (k) { o[k] = base[k]; });
        o[field] = v;
        return !formValid(form, o);
      });
      check("D3 " + field + " ค่าที่ต้องผ่าน", goodOk, "ค่าเหล่านี้ต้องผ่าน: " + JSON.stringify(c[1]));
      check("D3 " + field + " ค่าที่ต้องไม่ผ่าน", badOk, "ค่าเหล่านี้ต้องไม่ผ่าน: " + JSON.stringify(c[2]));
    });
  });

  // ---------- D4 หน้าที่ผ่านการตรวจ accessibility ----------
  inSection("d4", function (el) {
    var heads = Array.from(el.querySelectorAll("h1, h2, h3, h4, h5, h6"));
    var imgs = Array.from(el.querySelectorAll("img"));
    var buttons = Array.from(el.querySelectorAll("button"));
    var links = Array.from(el.querySelectorAll("a"));
    var table = el.querySelector("table");
    var form = el.querySelector("form");
    var weak = ["คลิกที่นี่", "ที่นี่", "อ่านต่อ", "click here", "here"];
    check("D4 ไม่มี h1 ใน section", el.querySelectorAll("h1").length === 0 && heads.length >= 3, "ใช้หัวข้อ h2 ขึ้นไปอย่างน้อยสามตัว (h1 ของทั้งหน้าอยู่นอก section แล้ว)");
    check("D4 หัวข้อไม่ข้ามระดับ", headingJumps(el) === 0, "หัวข้อต้องเรียงต่อเนื่องไม่ข้ามระดับ");
    check("D4 รูปทุกรูปมี alt", imgs.length >= 1 && imgs.every(function (i) { return (i.getAttribute("alt") || "").trim().length >= 5; }), "ต้องมี <img> อย่างน้อยหนึ่งรูป ทุกรูปมี alt อย่างน้อย 5 ตัวอักษร");
    check("D4 ช่องกรอกมี label", !!form && allLabelled(form) && form.querySelectorAll("input, select, textarea").length >= 3, "ต้องมี <form> ที่มีช่องกรอกอย่างน้อยสามช่อง ทุกช่องมี label");
    check("D4 ปุ่มทุกปุ่มมีชื่อ", buttons.length >= 2 && buttons.every(function (b) { return buttonName(b).length >= 2; }), "ต้องมี <button> อย่างน้อยสองปุ่ม ทุกปุ่มมีข้อความหรือ aria-label");
    check("D4 มีปุ่มไอคอนพร้อม aria-label", buttons.some(function (b) { return b.hasAttribute("aria-label") && b.textContent.trim().length <= 2; }), "ต้องมีปุ่มที่มีแต่สัญลักษณ์ และมี aria-label");
    check("D4 ลิงก์มีข้อความที่บอกปลายทาง", links.length >= 2 && links.every(function (a) { var t = a.textContent.trim().toLowerCase(); return t.length >= 4 && weak.indexOf(t) === -1; }), "ต้องมี <a> อย่างน้อยสองตัว ข้อความไม่ใช่ คลิกที่นี่ หรือ อ่านต่อ");
    check("D4 ตารางครบโครงสร้าง", !!table && !!table.querySelector("caption") && !!table.querySelector("thead th[scope='col']") && !!table.querySelector("tbody td"), 'ต้องมีตารางที่มี <caption>, <thead> พร้อม <th scope="col"> และ <tbody>');
    check("D4 landmark", !!el.querySelector("header nav") && !!el.querySelector("footer") && !!el.querySelector("article, section"), "ต้องมี header ที่มี nav, footer และ article หรือ section");
    check("D4 ไม่มี main เพิ่ม", el.querySelectorAll("main").length === 0, "ห้ามมี <main> เพิ่ม");
    check("D4 ไม่มี tabindex บวกและ div onclick", el.querySelectorAll("[onclick]").length === 0 && Array.from(el.querySelectorAll("[tabindex]")).every(function (n) { return Number(n.getAttribute("tabindex")) <= 0; }), "ห้ามมี tabindex ค่าบวกและ onclick");
    check("D4 role alert", !!el.querySelector('[role="alert"]'), 'ต้องมี element ที่มี role="alert"');
  });

  console.log("สรุป: PASS " + passed + " FAIL " + failed);
  window.__challengeResult = { passed: passed, failed: failed };
});
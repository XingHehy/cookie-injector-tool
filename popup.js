const cookieText = document.getElementById("cookieText");
// 定义日志函数：显示消息，3秒后自动清空隐藏
const log = (msg) => {
  // 获取日志元素并显示文本
  const logEl = document.getElementById("log");
  logEl.innerText = msg;

  // 3秒（3000毫秒）后清空内容实现隐藏
  setTimeout(() => {
    logEl.innerText = "";
  }, 3000);
};

let isEditing = false;
let refreshTimer = null;

// ===== Tab =====
document.querySelectorAll(".tab").forEach((tab) => {
  tab.onclick = () => switchTab(tab.dataset.tab);
});

function switchTab(tabId) {
  document
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelectorAll(".tab-content")
    .forEach((c) => c.classList.remove("active"));

  document.querySelector(`[data-tab="${tabId}"]`).classList.add("active");
  document.getElementById(tabId).classList.add("active");

  if (tabId === "tab2") refreshCookieTable();
}

// ===== domain =====
async function getCurrentDomain() {
  const tab = await chrome.tabs.query({ active: true, currentWindow: true });
  return new URL(tab[0].url).hostname;
}

// ===== cookies =====
async function getCookies() {
  const domain = await getCurrentDomain();
  return chrome.cookies.getAll({ domain });
}

// ===== parse =====
function parseCookie(input, domain) {
  input = input.trim();
  if (!input) return [];

  if (input.startsWith("{") || input.startsWith("[")) {
    const data = JSON.parse(input);
    if (Array.isArray(data)) return data;
    return Object.entries(data).map(([k, v]) => ({
      name: k,
      value: v,
      domain,
      path: "/",
    }));
  }

  if (input.includes("=") && input.includes(";")) {
    return input.split(";").map((i) => {
      const [k, v] = i.trim().split("=");
      return { name: k, value: v, domain, path: "/" };
    });
  }

  if (input.includes("\t")) {
    return input.split("\n").map((l) => {
      const p = l.split("\t");
      return { domain: p[0], path: p[2], name: p[5], value: p[6] };
    });
  }

  throw new Error("格式错误");
}

// ===== inject =====
inject.onclick = async () => {
  try {
    const domain = await getCurrentDomain();
    const list = parseCookie(cookieText.value, domain);
    for (const c of list) {
      await chrome.cookies.set({
        url: (c.secure ? "https://" : "http://") + c.domain.replace(/^\./, ""),
        name: c.name,
        value: c.value,
        path: c.path || "/",

        secure: c.secure || false,
        httpOnly: c.httpOnly || false,

        expirationDate: c.expirationDate,
      });
    }
    log("注入成功");
  } catch (e) {
    log(e.message);
  }
};

clear.onclick = () => (cookieText.value = "");

// ===== export =====
async function exportCookies(type) {
  switchTab("tab1");
  const cookies = await getCookies();

  if (type === "header") {
    cookieText.value = cookies.map((c) => `${c.name}=${c.value}`).join("; ");
  }
  if (type === "jsonArray") {
    cookieText.value = JSON.stringify(cookies, null, 2);
  }
  if (type === "jsonObject") {
    const obj = {};
    cookies.forEach((c) => (obj[c.name] = c.value));
    cookieText.value = JSON.stringify(obj, null, 2);
  }
  if (type === "netscape") {
    cookieText.value = cookies
      .map(
        (c) => `${c.domain}\tTRUE\t${c.path}\tFALSE\t0\t${c.name}\t${c.value}`,
      )
      .join("\n");
  }
}

exportHeader.onclick = () => exportCookies("header");
exportJsonArray.onclick = () => exportCookies("jsonArray");
exportJsonObject.onclick = () => exportCookies("jsonObject");
exportNetscape.onclick = () => exportCookies("netscape");

// ===== table =====
async function refreshCookieTable() {
  if (isEditing) return;

  const table = document.getElementById("cookieTable");
  table.innerHTML = "";
  const cookies = await getCookies();

  cookies.forEach((c) => {
    const tr = document.createElement("tr");

    const cell = (text, field) => {
      const td = document.createElement("td");
      td.innerText = text;

      td.onclick = () => {
        isEditing = true;

        const input = document.createElement("input");
        input.value = text;
        input.style.width = "100%";
        td.innerHTML = "";
        td.appendChild(input);
        input.focus();

        input.onblur = async () => {
          const val = input.value;

          await chrome.cookies.remove({
            url: "https://" + c.domain,
            name: c.name,
          });

          c[field] = val;

          await chrome.cookies.set({
            url: "https://" + c.domain,
            name: c.name,
            value: c.value,
            path: c.path || "/",
          });

          isEditing = false;
          refreshCookieTable();
        };
      };

      return td;
    };

    tr.appendChild(cell(c.name, "name"));
    tr.appendChild(cell(c.value, "value"));
    tr.appendChild(cell(c.domain, "domain"));
    tr.appendChild(cell(c.path, "path"));

    const td = document.createElement("td");
    const btn = document.createElement("button");
    btn.innerText = "删";

    btn.onclick = async () => {
      await chrome.cookies.remove({
        url: "https://" + c.domain,
        name: c.name,
      });
    };

    td.appendChild(btn);
    tr.appendChild(td);

    table.appendChild(tr);
  });
}

// ===== 监听 cookie 变化（核心🔥） =====
chrome.cookies.onChanged.addListener(() => {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    refreshCookieTable();
  }, 300);
});

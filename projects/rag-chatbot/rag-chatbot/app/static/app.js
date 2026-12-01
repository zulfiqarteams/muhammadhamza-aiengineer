const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const state = { selected: new Set(), docs: [] };

async function loadDocs() {
  const res = await fetch("/api/documents");
  state.docs = await res.json();
  const ids = new Set(state.docs.map((d) => d.doc_id));
  state.selected = new Set([...state.selected].filter((id) => ids.has(id)));
  const ul = $("docs");
  ul.innerHTML = "";
  if (!state.docs.length) ul.innerHTML = '<li class="none">No documents yet.</li>';
  state.docs.forEach((d) => {
    const li = document.createElement("li");
    li.innerHTML = `<input type="checkbox" aria-label="Limit questions to ${esc(d.filename)}" ${state.selected.has(d.doc_id) ? "checked" : ""}>
      <div class="meta"><span class="name" title="${esc(d.filename)}">${esc(d.filename)}</span>
      <span class="sub">${d.pages} pages, ${d.chunks} passages</span></div>
      <button type="button">Remove</button>`;
    li.querySelector("input").onchange = (e) => {
      e.target.checked ? state.selected.add(d.doc_id) : state.selected.delete(d.doc_id);
      scope();
    };
    li.querySelector("button").onclick = async () => {
      await fetch(`/api/documents/${d.doc_id}`, { method: "DELETE" });
      loadDocs();
    };
    ul.appendChild(li);
  });
  scope();
}

function scope() {
  $("scopeNote").textContent = state.selected.size
    ? `Searching ${state.selected.size} selected` : state.docs.length ? "Searching all" : "";
}

function status(msg, err) {
  $("upStatus").textContent = msg;
  $("upStatus").className = "status" + (err ? " err" : "");
}

async function upload(files) {
  const list = [...files].filter((f) => f.name.toLowerCase().endsWith(".pdf"));
  if (!list.length) return status("Only PDF files are supported.", true);
  const fd = new FormData();
  list.forEach((f) => fd.append("files", f));
  status("Reading and indexing…");
  try {
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.errors.length) status(data.errors.join(" "), true);
    else status(`Added ${data.added.length} document${data.added.length > 1 ? "s" : ""}.`);
  } catch { status("Upload failed. Is the server running?", true); }
  loadDocs();
}

const drop = $("drop");
$("file").onchange = (e) => { upload(e.target.files); e.target.value = ""; };
drop.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("file").click(); } };
["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (e) => upload(e.dataTransfer.files));

function render(text, msgId) {
  return esc(text).split(/\n{2,}/).map((p) =>
    `<p>${p.replace(/\n/g, "<br>").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\[(\d+)\]/g, `<button type="button" class="cite" data-t="${msgId}-$1">$1</button>`)}</p>`).join("");
}

let n = 0;
function addMsg(html, cls) {
  $("empty")?.remove();
  const d = document.createElement("div");
  d.className = "msg " + cls;
  d.innerHTML = html;
  $("log").appendChild(d);
  $("log").scrollTop = $("log").scrollHeight;
  return d;
}

async function ask(q) {
  const id = ++n;
  addMsg(esc(q), "user");
  const bot = addMsg('<span class="thinking">Searching your documents…</span>', "bot");
  $("send").disabled = true;
  try {
    const res = await fetch("/api/ask", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q, doc_ids: state.selected.size ? [...state.selected] : null }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Something went wrong.");
    const src = data.sources.map((s) => `<div class="src" id="s-${id}-${s.n}">
      <b>[${s.n}] ${esc(s.filename)}, page ${s.page}</b><span class="score">match ${Math.round(s.score * 100)}%</span>
      <details><summary>Show passage</summary><p>${esc(s.text)}</p></details></div>`).join("");
    bot.innerHTML = `<div class="text">${render(data.answer, id)}</div>${src ? `<div class="sources">${src}</div>` : ""}`;
    bot.querySelectorAll(".cite").forEach((b) => b.onclick = () => {
      const el = $("s-" + b.dataset.t);
      if (!el) return;
      el.querySelector("details").open = true;
      el.classList.add("flash");
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      setTimeout(() => el.classList.remove("flash"), 1200);
    });
  } catch (err) {
    bot.innerHTML = `<span class="err">${esc(err.message)}</span>`;
  }
  $("send").disabled = false;
  $("log").scrollTop = $("log").scrollHeight;
}

$("form").onsubmit = (e) => {
  e.preventDefault();
  const q = $("q").value.trim();
  if (!q) return;
  $("q").value = "";
  $("q").style.height = "auto";
  ask(q);
};
$("q").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("form").requestSubmit(); } };
$("q").oninput = (e) => { e.target.style.height = "auto"; e.target.style.height = e.target.scrollHeight + "px"; };

loadDocs();

const CODE = {
removeAt: `def delete_at_index(self, index):
    if index < 0 or self.head is None:
        print("Invalid index")
        return

    if index == 0:
        self.head = self.head.next
        return

    previous_node = self.head
    position = 0

    while previous_node.next is not None and position < index - 1:
        previous_node = previous_node.next
        position += 1

    if previous_node.next is None:
        print("Index out of range")
        return

    previous_node.next = previous_node.next.next`,
init: `def __init__(self):
    self.head = None`,
append: `def append_at_end(self, value):
    new_node = Node(value)

    if self.head is None:
        self.head = new_node

    else:
        current_node = self.head

        while current_node.next is not None:
            current_node = current_node.next

        current_node.next = new_node`,
print: `def print_list(self):
    if self.head is None:
        print("List is empty")
    else:
        current_node = self.head

        while current_node is not None:
            print(current_node.val, end=" -> ")
            current_node = current_node.next

        print("None")`,
insert: `def insert_at_index(self, value, index):
    if index < 0:
        print("Invalid index")
        return

    new_node = Node(value)

    if index == 0:
        new_node.next = self.head
        self.head = new_node
        return

    current_node = self.head
    previous_node = None
    position = 0

    while current_node is not None and position < index:
        previous_node = current_node
        current_node = current_node.next
        position += 1

    if position != index:
        print("Index out of range")
        return

    previous_node.next = new_node
    new_node.next = current_node`,
remove: `def delete_by_value(self, value):
    current_node = self.head

    if current_node is None:
        print("List is empty")
        return

    if current_node.val == value:
        self.head = current_node.next
        return

    previous_node = None

    while current_node is not None:
        if current_node.val == value:
            previous_node.next = current_node.next
            return

        previous_node = current_node
        current_node = current_node.next

    print("Node not found")`
};
const $ = id => document.getElementById(id);
let list, steps, pos, timer, uid = 0;
const box = v => ({ id: "n" + uid++, v });
const chain = () => list.map(b => b.v).concat("None").join(" → ");

function step(m, line, say, more = {}) {
  steps.push({ m, line, say, list: list.slice(), extra: null, at: 0, cur: null, prv: null,
    toNew: null, fromNew: null, skip: null, head: 0, out: "", ...more });
}
function start(values) {
  stop(); $("msg").textContent = ""; list = values.map(box); steps = []; pos = 0;
  if (list.length) step("append", 0, "The list is ready. Pick an operation, then press <b>Next</b> or <b>Play</b>.");
  else step("init", 1, "<b>self.head = None</b>. The list is empty.");
  render();
}
function number(id) {
  const v = $(id).value.trim();
  if (/^-?\d+$/.test(v)) return Number(v);
  $("msg").textContent = "Type a whole number, such as 25, in the highlighted box.";
  $(id).focus();
  return null;
}
function full() {
  if (list.length < 8) return false;
  $("msg").textContent = "The page holds 8 boxes. Delete one or press Reset.";
  return true;
}
function run(operation) {
  stop(); const first = steps.length;
  operation();
  pos = first; $("msg").textContent = ""; render();
  $("say").scrollIntoView({ behavior: "smooth", block: "nearest" });
  if ($("auto").checked) $("play").click();
}

function append(v) {
  const n = list.length, node = box(v), e = { extra: node, at: n };
  step("append", 1, `Make <b>new_node</b> holding ${v}. Its next is None.`, e);
  step("append", 3, `Is the list empty? <b>${n ? "No" : "Yes"}</b>.`, e);
  if (!n) { list.push(node); step("append", 4, "<b>head</b> now points to the new box."); }
  else {
    step("append", 6, "Go into <b>else</b>.", e);
    step("append", 7, "Put <b>current_node</b> on the first box.", { ...e, cur: 0 });
    for (let i = 0; i < n - 1; i++) {
      step("append", 9, "Is there a box after this one? <b>Yes</b>.", { ...e, cur: i });
      step("append", 10, "Move to the next box.", { ...e, cur: i + 1 });
    }
    step("append", 9, "Is there a box after this one? <b>No</b>. Stop the loop.", { ...e, cur: n - 1 });
    step("append", 12, `The last box now points to ${v}.`, { ...e, cur: n - 1, toNew: n - 1 });
    list.push(node);
  }
  step("append", 0, `Done! <b>${chain()}</b>`);
}

function insert(v, index) {
  const n = list.length;
  step("insert", 1, `Is the index ${index} below 0? <b>${index < 0 ? "Yes" : "No"}</b>.`);
  if (index < 0) {
    step("insert", 2, "Print <b>Invalid index</b>.", { out: "Invalid index" });
    step("insert", 3, "Return. The list is unchanged.", { out: "Invalid index" });
    return;
  }
  const node = box(v), e = { extra: node, at: Math.min(index, n) };
  step("insert", 5, `Make <b>new_node</b> holding ${v}.`, e);
  step("insert", 7, `Is the index 0? <b>${index ? "No" : "Yes"}</b>.`, e);
  if (index === 0) {
    const link = { ...e, fromNew: n ? 0 : null };
    step("insert", 8, `<b>new_node.next = self.head</b>. The new box points to ${n ? "the old first box" : "None"}.`, link);
    list.unshift(node);
    step("insert", 9, "<b>self.head = new_node</b>. It is now the first box.");
    step("insert", 10, `Return. <b>${chain()}</b>`);
    return;
  }
  let cur = 0, prv = null;
  const at = () => ({ ...e, cur, prv });
  step("insert", 12, "<b>current_node</b> starts at head.", at());
  step("insert", 13, "<b>previous_node</b> starts as None.", at());
  step("insert", 14, "<b>position</b> starts at 0.", at());
  while (cur < n && cur < index) {
    step("insert", 16, `Not at None, and position ${cur} &lt; ${index}: <b>True</b>.`, at());
    prv = cur;
    step("insert", 17, "<b>previous_node</b> moves onto current_node.", at());
    cur++;
    step("insert", 18, "<b>current_node</b> moves one box ahead.", at());
    step("insert", 19, `<b>position</b> becomes ${cur}.`, at());
  }
  step("insert", 16, cur === index ? `position ${cur} &lt; ${index} is <b>False</b>. Stop.` : "current_node is None, so the loop stops.", at());
  step("insert", 21, `Is position (${cur}) different from index (${index})? <b>${cur !== index ? "Yes" : "No"}</b>.`, at());
  if (cur !== index) {
    const out = "Index out of range";
    step("insert", 22, `Print <b>${out}</b>.`, { out });
    step("insert", 23, "Return. The new box is never joined, so the list is unchanged.", { out });
    return;
  }
  step("insert", 25, "<b>previous_node.next = new_node</b>.", { ...at(), toNew: prv });
  step("insert", 26, `<b>new_node.next = current_node</b>${cur === n ? " (None, so it is the new tail)" : ""}.`, { ...at(), toNew: prv, fromNew: cur < n ? cur : null });
  list.splice(index, 0, node);
  step("insert", 0, `Done! <b>${chain()}</b>`);
}

function remove(v) {
  const n = list.length;
  step("remove", 1, "<b>current_node</b> starts at head.", { cur: 0 });
  step("remove", 3, `Is the list empty? <b>${n ? "No" : "Yes"}</b>.`, { cur: 0 });
  if (!n) {
    step("remove", 4, "Print <b>List is empty</b>.", { out: "List is empty" });
    step("remove", 5, "Return. Nothing to delete.", { out: "List is empty" });
    return;
  }
  const found = list[0].v === v;
  step("remove", 7, `Does the first box hold ${v}? <b>${found ? "Yes" : "No"}</b>.`, { cur: 0 });
  if (found) {
    step("remove", 8, "<b>self.head</b> moves to the second place. The old box is left behind.", { cur: 0, head: 1 });
    list.shift();
    step("remove", 9, `Return. <b>${chain()}</b>`);
    return;
  }
  let cur = 0, prv = null;
  const at = () => ({ cur, prv });
  step("remove", 11, "<b>previous_node</b> starts as None.", at());
  while (cur < n) {
    step("remove", 13, "Is current_node on a box? <b>Yes</b>.", at());
    const hit = list[cur].v === v;
    step("remove", 14, `Does it hold ${v}? <b>${hit ? "Yes" : "No"}</b>.`, at());
    if (hit) {
      step("remove", 15, "<b>previous_node.next = current_node.next</b>. The arrow jumps over the box.", { ...at(), skip: [prv, cur + 1] });
      list.splice(cur, 1);
      step("remove", 16, `Return. <b>${chain()}</b>`);
      return;
    }
    prv = cur;
    step("remove", 18, "<b>previous_node</b> moves onto current_node.", at());
    cur++;
    step("remove", 19, "<b>current_node</b> moves ahead.", at());
  }
  step("remove", 13, "current_node is None. Stop the loop.", at());
  step("remove", 21, "Print <b>Node not found</b>.", { ...at(), out: "Node not found" });
}

function removeAt(index) {
  const n = list.length, m = "removeAt";
  const bad = index < 0 || !n;
  step(m, 1, `Is the index below 0, or the list empty? <b>${bad ? "Yes" : "No"}</b>.`);
  if (bad) return step(m, 2, "Print <b>Invalid index</b>. The list is unchanged.", { out: "Invalid index" });
  step(m, 5, `Is the index 0? <b>${index ? "No" : "Yes"}</b>.`);
  if (!index) {
    step(m, 6, "<b>head</b> moves to the second place.", { head: 1 });
    list.shift();
    return step(m, 7, `Done! <b>${chain()}</b>`);
  }
  let p = 0;
  step(m, 9, "<b>previous_node</b> starts at head.", { prv: 0 });
  while (p < n - 1 && p < index - 1) {
    p++;
    step(m, 13, `Move <b>previous_node</b> to position ${p}.`, { prv: p });
  }
  if (p === n - 1) return step(m, 17, "Print <b>Index out of range</b>.", { prv: p, out: "Index out of range" });
  step(m, 20, "The arrow jumps over the box being deleted.", { prv: p, cur: p + 1, skip: [p, p + 2] });
  list.splice(index, 1);
  step(m, 0, `Done! <b>${chain()}</b>`);
}

function printList() {
  const n = list.length;
  step("print", 1, `Is the list empty? <b>${n ? "No" : "Yes"}</b>.`);
  if (!n) return step("print", 2, "Print that the list is empty.", { out: "List is empty" });
  let out = "";
  step("print", 3, "Go into <b>else</b>.");
  step("print", 4, "Put <b>current_node</b> on the first box.", { cur: 0 });
  list.forEach((b, i) => {
    step("print", 6, "Is current_node on a box? <b>Yes</b>.", { cur: i, out });
    out += b.v + " -> ";
    step("print", 7, `Print <b>${b.v}</b>.`, { cur: i, out });
    step("print", 8, "Move to the next place.", { cur: i + 1, out });
  });
  step("print", 6, "current_node is None. Stop.", { cur: n, out });
  step("print", 10, "Print None. Finished.", { out: out + "None" });
}

const X = i => 20 + i * 120;
function el(id, cls, html, left, top) {
  let e = $(id);
  if (!e) {
    e = document.createElement("div"); e.id = id;
    e.style.left = left + "px"; e.style.top = top + "px";
    $("stage").appendChild(e); e.offsetWidth;
  }
  e.className = cls; e.innerHTML = html;
  e.style.left = left + "px"; e.style.top = top + "px";
  return id;
}
function render() {
  const s = steps[pos], n = s.list.length, used = [];
  let lines = "";
  const path = d => lines += `<path d="${d}" fill="none" stroke="#24303d" stroke-width="2.5" marker-end="url(#a)"/>`;
  const noneX = n ? X(n) + 10 : 140;
  s.list.forEach((b, i) => {
    used.push(el(b.id, "node" + (s.cur === i ? " on" : ""), `<b>${b.v}</b><i></i>`, X(i), 70));
    const end = i < n - 1 ? X(i + 1) - 2 : noneX - 6;
    if (s.skip && s.skip[0] === i) path(`M${X(i) + 68} 82 C${X(i) + 110} 25 ${X(i) + 210} 25 ${s.skip[1] < n ? X(s.skip[1]) + 20 : noneX + 10} 70`);
    else if (s.toNew !== i) path(`M${X(i) + 68} 95 L${end} 95`);
  });
  if (s.extra) {
    used.push(el(s.extra.id, "node on", `<b>${s.extra.v}</b><i></i>`, X(s.at), 190));
    used.push(el("new", "tag", "new_node", X(s.at) - 15, 245));
    if (s.toNew !== null) path(`M${X(s.toNew) + 68} 95 L${X(s.at) + 8} 188`);
    if (s.fromNew !== null) path(`M${X(s.at) + 68} 215 L${X(s.fromNew) + 45} 123`);
  }
  used.push(el("none", "none", "None", noneX, 83));
  if (!n) path(`M60 95 L${noneX - 6} 95`);
  used.push(el("head", "tag", "head<br>↓", X(s.head) - 15, 15));
  if (s.cur !== null) used.push(el("cur", "tag", "↑<br>current_node" + (s.prv === s.cur ? "<br>previous_node" : ""), X(s.cur) - 15, 122));
  if (s.prv !== null && s.prv !== s.cur) used.push(el("prv", "tag", "↑<br>previous_node", X(s.prv) - 15, 122));

  s.list.forEach((b, i) => $(b.id).onclick = () => pick(b.v, i));
  $("chips").replaceChildren(...list.map((b, i) => {
    const c = document.createElement("button");
    c.textContent = `${b.v} (index ${i})`;
    c.onclick = () => pick(b.v, i);
    return c;
  }));
  $("facts").textContent = list.length ? `The list has ${list.length} node(s). Head is ${list[0].v} and tail is ${list[list.length - 1].v}.` : "The list is empty, so head is None.";
  $("seek").max = steps.length - 1; $("seek").value = pos;
  [...$("stage").querySelectorAll("div")].forEach(e => { if (!used.includes(e.id)) e.remove(); });
  const width = Math.max(500, X(n + 1) + 100);
  $("stage").style.width = width + "px";
  if (!$("stage").querySelector("svg")) $("stage").insertAdjacentHTML("afterbegin", "<svg></svg>");
  const svg = $("stage").querySelector("svg");
  svg.setAttribute("width", width); svg.setAttribute("height", 290);
  svg.innerHTML = `<defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#24303d"/></marker></defs>${lines}`;
  $("scroll").scrollTo({ left: X(s.cur ?? s.at) - $("scroll").clientWidth / 2, behavior: "smooth" });
  $("say").innerHTML = s.say;
  $("out").textContent = s.out;
  $("code").innerHTML = CODE[s.m].split("\n").map((t, i) => `<div class="${i === s.line ? "on" : ""}">${t.replace(/</g, "&lt;")}</div>`).join("");
  $("count").textContent = `Step ${pos + 1} of ${steps.length}`;
  $("prev").disabled = pos === 0;
  $("next").disabled = pos === steps.length - 1;
}
function go(d) { if (steps[pos + d]) { pos += d; render(); } }
function stop() { clearInterval(timer); timer = null; $("play").textContent = "Play"; }
$("play").onclick = () => {
  if (timer) return stop();
  $("play").textContent = "Pause";
  if (pos === steps.length - 1) { pos = 0; render(); }
  timer = setInterval(() => { go(1); if (pos === steps.length - 1) stop(); }, +$("speed").value);
};
$("next").onclick = () => { stop(); go(1); };
$("prev").onclick = () => { stop(); go(-1); };
$("add").onclick = () => { const v = number("value"); if (v !== null && !full()) run(() => append(v)); };
$("ins").onclick = () => { const v = number("insValue"), i = number("index"); if (v !== null && i !== null && !full()) run(() => insert(v, i)); };
$("del").onclick = () => { const v = number("target"); if (v !== null) run(() => remove(v)); };
$("show").onclick = () => run(printList);
$("reset").onclick = () => start([10, 20, 30]);
$("empty").onclick = () => start([]);
$("delAt").onclick = () => { const i = number("delIndex"); if (i !== null) run(() => removeAt(i)); };
function pick(v, i) { $("target").value = v; $("delIndex").value = i; openTab("pDel"); }
function openTab(id) {
  $("msg").textContent = "";
  document.querySelectorAll(".panel").forEach(p => p.hidden = p.id !== id);
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === id));
}
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => openTab(b.dataset.p));
document.querySelectorAll(".panel input").forEach(x => x.onkeydown = e => {
  if (e.key === "Enter") x.closest(".row").querySelector("button").click();
});
function page() {
  const about = location.hash === "#about";
  if (about) stop();
  $("about").hidden = !about; $("home").hidden = about;
  window.scrollTo(0, 0);
}
$("aboutBtn").onclick = () => location.hash = "about";
$("back").onclick = () => location.hash = "";
window.onhashchange = page;
page();
$("seek").oninput = () => { stop(); pos = +$("seek").value; render(); };
$("speed").onchange = () => { if (timer) { stop(); $("play").click(); } };
document.onkeydown = e => {
  if ($("home").hidden || e.target.matches("input, select")) return;
  if (e.key === "ArrowRight") $("next").click();
  if (e.key === "ArrowLeft") $("prev").click();
};
start([10, 20, 30]);

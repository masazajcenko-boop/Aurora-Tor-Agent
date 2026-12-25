"use strict";
const params = new URLSearchParams(location.search);
const targetTabId = Number(params.get("targetTabId"));
const $ = (id) => document.getElementById(id);
const stateEl = $("runtime-state"), observeButton = $("observe-button"), pageOutput = $("page-output");
let currentTab = null, lastSnapshot = null, busy = false;

function setState(message) { stateEl.textContent = message; }
function addMessage(text, role) {
  const item = document.createElement("div"); item.className = "message " + role;
  item.textContent = text; $("messages").append(item); item.scrollIntoView({ block: "end" });
}
async function executeInPage(func, args = []) {
  if (!currentTab?.id) throw new Error("Не выбрана вкладка.");
  const result = await browser.scripting.executeScript({ target: { tabId: currentTab.id }, func, args });
  if (!result?.[0]?.result) throw new Error("Страница не вернула результат.");
  return result[0].result;
}
async function loadTargetTab() {
  if (!Number.isInteger(targetTabId) || targetTabId <= 0) {
    $("tab-title").textContent = "Не удалось определить вкладку";
    $("tab-url").textContent = "Закрой окно и открой Aurora кнопкой на нужной странице.";
    observeButton.disabled = true; return;
  }
  try {
    currentTab = await browser.tabs.get(targetTabId);
    if (!/^https?:/i.test(currentTab.url || "")) throw new Error("Поддерживаются только HTTP и HTTPS.");
    $("tab-title").textContent = currentTab.title || "Без заголовка";
    $("tab-url").textContent = currentTab.url; observeButton.disabled = false;
  } catch (e) {
    $("tab-title").textContent = "Вкладка недоступна"; $("tab-url").textContent = e.message; observeButton.disabled = true;
  }
}
function pageSnapshot() {
  const clean = (s, n=160) => String(s || "").replace(/\s+/g, " ").trim().slice(0,n);
  const visible = (e) => { const r=e.getBoundingClientRect(), s=getComputedStyle(e); return r.width>1&&r.height>1&&s.display!=="none"&&s.visibility!=="hidden"&&Number(s.opacity)!==0&&r.bottom>0&&r.top<innerHeight; };
  const selector = "a[href],button,input,textarea,select,[role=button],[role=link],[role=checkbox],[role=tab],[role=menuitem],[tabindex]:not([tabindex='-1'])";
  const found=[], seen=new Set(), roots=[document];
  while(roots.length && found.length<100) {
    const root=roots.shift(); if(seen.has(root)) continue; seen.add(root);
    for(const e of root.querySelectorAll(selector)) {
      if(!visible(e)||e.type==="hidden") continue;
      const isField=/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName);
      const label=clean(e.getAttribute("aria-label")||e.labels?.[0]?.innerText||e.getAttribute("placeholder")||e.getAttribute("title")||(!isField?e.innerText:"")||e.getAttribute("name")||"без подписи");
      found.push({id:found.length+1,tag:e.tagName.toLowerCase(),type:e.type||"",label,href:e.tagName==="A"?e.href:"",disabled:!!e.disabled});
      if(found.length>=100) break;
    }
  }
  window.__auroraAgentElements = found.map((x,i)=>({id:x.id,selectorIndex:i}));
  return {title:clean(document.title,240),url:location.href,language:document.documentElement.lang||"",elements:found,
    text:clean(document.body?.innerText||"",8000),scroll:{top:Math.round(scrollY),height:document.documentElement.scrollHeight}};
}
function clickElement(id) {
  const n=Number(id), selector="a[href],button,input,textarea,select,[role=button],[role=link],[role=checkbox],[role=tab],[role=menuitem],[tabindex]:not([tabindex='-1'])";
  const els=[...document.querySelectorAll(selector)].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.display!=="none"&&s.visibility!=="hidden"&&Number(s.opacity)!==0&&r.bottom>0&&r.top<innerHeight&&e.type!=="hidden";});
  const e=els[n-1]; if(!e) return {ok:false,error:"Элемент устарел. Сначала обнови наблюдение."};
  if(e.matches("input,textarea,select")||e.isContentEditable) return {ok:false,error:"Это поле ввода. Используй отдельное действие заполнения."};
  if(e.matches("button,input[type=submit],input[type=image]") || e.closest("form")) return {ok:false,confirmRequired:true,error:"Кнопка может отправить форму. Для безопасности автоматический клик заблокирован."};
  e.scrollIntoView({block:"center"}); e.click();
  return {ok:true,tag:e.tagName.toLowerCase(),label:(e.innerText||e.getAttribute("aria-label")||"").trim().slice(0,100),url:location.href};
}
function fillField(id,value) {
  const n=Number(id), selector="a[href],button,input,textarea,select,[role=button],[role=link],[role=checkbox],[role=tab],[role=menuitem],[tabindex]:not([tabindex='-1'])";
  const els=[...document.querySelectorAll(selector)].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.display!=="none"&&s.visibility!=="hidden"&&Number(s.opacity)!==0&&r.bottom>0&&r.top<innerHeight&&e.type!=="hidden";});
  const e=els[n-1]; if(!e||!e.matches("input:not([type=password]):not([type=hidden]),textarea")) return {ok:false,error:"Нужное обычное текстовое поле не найдено."};
  if(e.type==="file"||e.type==="email"||e.type==="tel"||e.type==="number") return {ok:false,error:"Автозаполнение этого типа поля отключено."};
  const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),"value")?.set;
  if(setter) setter.call(e,String(value).slice(0,2000)); else e.value=String(value).slice(0,2000);
  e.dispatchEvent(new Event("input",{bubbles:true})); e.dispatchEvent(new Event("change",{bubbles:true}));
  return {ok:true,message:"Текст вставлен. Отправка формы не выполнялась."};
}
function scrollPage(direction) { window.scrollBy({top:Math.max(250,Math.floor(innerHeight*.75))*(direction==="up"?-1:1),behavior:"instant"}); return {ok:true,scrollY}; }

observeButton.addEventListener("click", async () => {
  if(busy) return; busy=true; observeButton.disabled=true; setState("Изучаю…"); pageOutput.textContent="Снимаю структуру страницы…";
  try {
    lastSnapshot=await executeInPage(pageSnapshot);
    pageOutput.textContent=["ЗАГОЛОВОК: "+lastSnapshot.title,"URL: "+lastSnapshot.url,"ЯЗЫК: "+(lastSnapshot.language||"не указан"),"ПРОКРУТКА: "+lastSnapshot.scroll.top+" / "+lastSnapshot.scroll.height,"","ЭЛЕМЕНТЫ (номер для команд):",...lastSnapshot.elements.map(e=>e.id+". ["+e.tag+"] "+e.label+(e.href?" → "+e.href:"")+(e.disabled?" [недоступен]":"")),"","ТЕКСТ СТРАНИЦЫ:",lastSnapshot.text||"(нет текста)"].join("\n");
    setState("Страница изучена"); addMessage("Обновила наблюдение. Найдено интерактивных элементов: "+lastSnapshot.elements.length+". Можно попросить меня перейти по ссылке №, нажать безопасную кнопку или прокрутить страницу. Пока без подключённой модели команды выполняются вручную через панель действий.", "assistant");
  } catch(e) { pageOutput.textContent="Ошибка чтения: "+e.message; setState("Ошибка"); }
  finally { busy=false; observeButton.disabled=false; }
});

function addActionButtons() {
  const box=document.createElement("div"); box.className="action-row";
  const mk=(label,fn)=>{const b=document.createElement("button");b.type="button";b.className="button";b.textContent=label;b.onclick=fn;box.append(b);};
  mk("Прокрутить вниз",async()=>{try{await executeInPage(scrollPage,["down"]);setState("Прокручено");}catch(e){setState(e.message);}});
  mk("Прокрутить вверх",async()=>{try{await executeInPage(scrollPage,["up"]);setState("Прокручено");}catch(e){setState(e.message);}});
  $("observe-button").after(box);
}
addActionButtons();

$("chat-form").addEventListener("submit", async event => {
  event.preventDefault(); const input=$("user-input"), message=input.value.trim(); if(!message)return;
  addMessage(message,"user"); input.value="";
  const m=/^(?:клик|нажми|нажать)\s+(\\d+)$/i.exec(message);
  const f=/^(?:введи|заполни)\s+(\\d+)\s*[:=]\s*([\s\S]+)$/i.exec(message);
  const s=/^(?:прокрути|скроль)\s+(вниз|вверх)$/i.exec(message);
  try {
    if(m) { const res=await executeInPage(clickElement,[Number(m[1])]); addMessage(res.ok?"Выполнено: "+(res.label||res.tag)+".":res.error,"assistant"); }
    else if(f) { if(!confirm("Вставить текст в поле №"+f[1]+"? Форма отправлена не будет.")) return; const res=await executeInPage(fillField,[Number(f[1]),f[2]]); addMessage(res.ok?res.message:res.error,"assistant"); }
    else if(s) { await executeInPage(scrollPage,[s[1]]); addMessage("Страница прокручена. Нажми «Изучить открытую страницу», чтобы обновить снимок.","assistant"); }
    else addMessage("Пока подключены базовые команды без языковой модели: «клик 3», «введи 2: текст», «прокрути вниз». Полноценный LLM-цикл, выбор провайдера, память A-RAG и вложения ещё предстоит перенести из Chrome Crawler.","assistant");
  } catch(e) { addMessage("Ошибка действия: "+e.message,"assistant"); }
});
void loadTargetTab();

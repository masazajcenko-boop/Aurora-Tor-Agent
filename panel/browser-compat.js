"use strict";
/*
 * Firefox adapter for the Chrome Crawler CDP calls.
 * This is NOT Chrome DevTools Protocol and cannot produce trusted native input.
 * It maps the supported subset to Firefox WebExtensions scripting APIs.
 */
const AuroraDebugger = (() => {
  const attached = new Set();
  const noopEvent = { addListener() {}, removeListener() {} };
  const main = async (tabId, func, args=[]) => {
    const rows = await browser.scripting.executeScript({target:{tabId},world:"MAIN",func,args});
    return rows?.[0]?.result;
  };
  async function attach(target) { attached.add(target.tabId); return {}; }
  async function detach(target) { attached.delete(target.tabId); return {}; }
  async function sendCommand(target, method, params={}) {
    const tabId=target.tabId;
    if(!attached.has(tabId)) await attach(target);
    if(method==="Emulation.setFocusEmulationEnabled"||method==="Emulation.setTouchEmulationEnabled"||method==="Runtime.enable") return {};
    if(method==="Runtime.addBinding") {
      const name=String(params.name||"");
      if(!/^[$A-Z_a-z][$\w]*$/.test(name)) throw new Error("Invalid Runtime binding name");
      await main(tabId,(binding)=>{Object.defineProperty(globalThis,binding,{configurable:true,value:(payload)=>window.postMessage({__auroraAgentBridge:"binding",name:binding,payload:String(payload)},"*")});},[name]);
      return {};
    }
    if(method==="Runtime.removeBinding") {
      await main(tabId,(name)=>{try{delete globalThis[name];}catch(_){}},[params.name]);
      return {};
    }
    if(method==="Runtime.compileScript") {
      try {
        const error=await main(tabId,(expression)=>{try{new Function("return ("+expression+")");return "";}catch(e){return String(e&&e.message||e);}},[String(params.expression||"")]);
        return error ? {exceptionDetails:{text:error,exception:{description:error}}} : {scriptId:"firefox-compiled"};
      } catch(e){ return {exceptionDetails:{text:e.message,exception:{description:e.message}}}; }
    }
    if(method==="Runtime.evaluate") {
      try {
        const value=await main(tabId,async(expression)=>{try{return await (0,eval)(expression);}catch(e){return {__auroraEvalError:String(e&&e.stack||e)};}},[String(params.expression||"")]);
        if(value&&value.__auroraEvalError) return {exceptionDetails:{text:value.__auroraEvalError,exception:{description:value.__auroraEvalError}}};
        return {result:{type:value===null?"object":typeof value,value}};
      } catch(e){return {exceptionDetails:{text:e.message,exception:{description:e.message}}};}
    }
    if(method==="Page.captureScreenshot") {
      const tab=await browser.tabs.get(tabId);
      const active=await browser.tabs.query({active:true,windowId:tab.windowId});
      if(!active.some(t=>t.id===tabId)) throw new Error("Firefox adapter captures only the active tab. Switch to the target tab and retry.");
      const data=await browser.tabs.captureVisibleTab(tab.windowId,{format:"png"});
      const viewport=await main(tabId,()=>({sx:scrollX,sy:scrollY,dpr:devicePixelRatio||1}));
      const bmp=await createImageBitmap(await (await fetch(data)).blob());
      const clip=params.clip||{x:0,y:0,width:bmp.width,height:bmp.height,scale:1};
      const dpr=bmp.width/Math.max(1,(await main(tabId,()=>innerWidth))||bmp.width);
      const sx=Math.max(0,Math.round((clip.x-(viewport.sx||0))*dpr));
      const sy=Math.max(0,Math.round((clip.y-(viewport.sy||0))*dpr));
      const sw=Math.max(1,Math.min(bmp.width-sx,Math.round(clip.width*dpr)));
      const sh=Math.max(1,Math.min(bmp.height-sy,Math.round(clip.height*dpr)));
      if(sx>=bmp.width||sy>=bmp.height) throw new Error("Screenshot region is outside the visible viewport.");
      const canvas=document.createElement("canvas");canvas.width=sw;canvas.height=sh;
      canvas.getContext("2d").drawImage(bmp,sx,sy,sw,sh,0,0,sw,sh);bmp.close?.();
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
      const bytes=new Uint8Array(await blob.arrayBuffer());let binary="";
      for(let i=0;i<bytes.length;i+=0x8000) binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
      return {data:btoa(binary)};
    }
    if(method==="Input.dispatchKeyEvent") {
      await main(tabId,(p)=>{
        const target=document.activeElement||document.body;
        const init={key:p.key||"",code:p.code||"",keyCode:p.windowsVirtualKeyCode||0,which:p.windowsVirtualKeyCode||0,bubbles:true,cancelable:true,ctrlKey:!!(p.modifiers&2),altKey:!!(p.modifiers&1),shiftKey:!!(p.modifiers&8),metaKey:!!(p.modifiers&4)};
        const type=p.type==="keyUp"?"keyup":"keydown";
        target.dispatchEvent(new KeyboardEvent(type,init));
        if(type==="keydown"&&p.text) target.dispatchEvent(new InputEvent("beforeinput",{data:p.text,inputType:"insertText",bubbles:true}));
      },[params]);
      return {};
    }
    if(method==="Input.dispatchMouseEvent") {
      await main(tabId,(p)=>{
        const el=document.elementFromPoint(p.x,p.y)||document;
        const base={clientX:p.x,clientY:p.y,button:p.button==="right"?2:p.button==="middle"?1:0,buttons:p.buttons||0,bubbles:true,cancelable:true,view:window};
        const map={mouseMoved:["pointermove","mousemove"],mousePressed:["pointerdown","mousedown"],mouseReleased:["pointerup","mouseup"]};
        for(const type of (map[p.type]||[])){const C=type.startsWith("pointer")?PointerEvent:MouseEvent;el.dispatchEvent(new C(type,{...base,pointerId:1,pointerType:"mouse",isPrimary:true}));}
        if(p.type==="mouseReleased"){el.dispatchEvent(new MouseEvent("click",{...base,detail:p.clickCount||1}));if((p.clickCount||1)>1)el.dispatchEvent(new MouseEvent("dblclick",{...base,detail:2}));}
      },[params]);
      return {};
    }
    if(method==="Input.dispatchTouchEvent") {
      await main(tabId,(p)=>{
        const point=(p.touchPoints&&p.touchPoints[0])||{};
        const target=document.elementFromPoint(point.x||0,point.y||0)||document;
        const type=p.type==="touchStart"?"pointerdown":p.type==="touchEnd"?"pointerup":"pointermove";
        target.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:"touch",isPrimary:true,clientX:point.x||0,clientY:point.y||0,buttons:p.type==="touchEnd"?0:1,bubbles:true,cancelable:true}));
      },[params]);
      return {};
    }
    throw new Error("Firefox adapter does not implement CDP method: "+method);
  }
  return {attach,detach,sendCommand,onDetach:noopEvent,onEvent:noopEvent};
})();

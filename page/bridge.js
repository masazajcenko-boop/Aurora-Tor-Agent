"use strict";
if (!window.__auroraAgentBridgeInstalled) {
  window.__auroraAgentBridgeInstalled = true;
  window.addEventListener("message",(event)=>{
    if(event.source!==window||!event.data||event.data.__auroraAgentBridge!=="binding") return;
    browser.runtime.sendMessage({type:"aurora-runtime-binding",name:event.data.name,payload:String(event.data.payload||"")}).catch(()=>{});
  });
}

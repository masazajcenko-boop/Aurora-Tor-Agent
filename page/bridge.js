"use strict";
// Isolated-world relay. The page-world binding is accepted only with the runner nonce.
window.addEventListener("message",(event)=>{
  if(event.source!==window||!event.data||event.data.__auroraAgentBridge!=="binding") return;
  browser.runtime.sendMessage({type:"aurora-runtime-binding",name:event.data.name,payload:String(event.data.payload||"")}).catch(()=>{});
});

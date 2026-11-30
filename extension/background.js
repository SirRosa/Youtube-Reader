chrome.action.onClicked.addListener(async tab => {
  if (!tab.id) return;
  try { await chrome.tabs.sendMessage(tab.id, {type:'AST_YT_EXPORT'}); await chrome.action.setBadgeText({tabId:tab.id,text:''}); }
  catch { await chrome.action.setBadgeText({tabId:tab.id,text:'!'}); }
});

chrome.runtime.onInstalled.addListener(() => {
  console.log('Geet installed — ready for Google Meet');
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_TAB_ID') {
    sendResponse({ tabId: sender.tab?.id });
  }
  return true;
});

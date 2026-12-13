const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "msclkid",
  "mc_eid",
  "igshid",
  "ref",
  "ref_src"
];

const RULE_ID = 1;

async function syncBlockingRule(enabled) {
  if (enabled) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [RULE_ID],
      addRules: [
        {
          id: RULE_ID,
          priority: 1,
          action: {
            type: "redirect",
            redirect: {
              transform: {
                queryTransform: {
                  removeParams: TRACKING_PARAMS
                }
              }
            }
          },
          condition: {
            resourceTypes: ["main_frame"]
          }
        }
      ]
    });
  } else {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [RULE_ID]
    });
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get(["enabled", "totalBlocked", "tabStats"]);
  const enabled = existing.enabled !== undefined ? existing.enabled : true;

  await chrome.storage.local.set({
    enabled,
    totalBlocked: existing.totalBlocked || 0,
    tabStats: existing.tabStats || {}
  });

  await syncBlockingRule(enabled);
});

// Fires whenever declarativeNetRequest strips parameters from a matching URL
chrome.declarativeNetRequest.onRuleMatchedDebug?.addListener(async (info) => {
  if (info.rule.ruleId !== RULE_ID || info.request.tabId < 0) return;

  try {
    const url = new URL(info.request.url);
    const stripped = TRACKING_PARAMS.filter((param) => url.searchParams.has(param));
    if (stripped.length === 0) return;

    const { totalBlocked = 0, tabStats = {} } =
      await chrome.storage.local.get(["totalBlocked", "tabStats"]);

    tabStats[info.request.tabId] = {
      url: url.origin + url.pathname,
      stripped
    };

    await chrome.storage.local.set({
      totalBlocked: totalBlocked + stripped.length,
      tabStats
    });

    // Slight delay so the badge isn't cleared by the redirect navigation completing
    setTimeout(() => {
      chrome.action.setBadgeText({
        tabId: info.request.tabId,
        text: String(stripped.length)
      });
      chrome.action.setBadgeBackgroundColor({
        tabId: info.request.tabId,
        color: "#0f766e"
      });
    }, 150);
  } catch {
    // Ignore non-standard URLs
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "TOGGLE_ENABLED") {
    syncBlockingRule(message.enabled).then(() => sendResponse({ ok: true }));
    return true;
  }
});
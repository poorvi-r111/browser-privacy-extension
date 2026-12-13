document.addEventListener("DOMContentLoaded", async () => {
  const toggleEl = document.getElementById("toggle-enabled");
  const tabCountEl = document.getElementById("tab-count");
  const totalCountEl = document.getElementById("total-count");
  const strippedListEl = document.getElementById("stripped-list");
  const statusTextEl = document.getElementById("status-text");
  const resetBtn = document.getElementById("reset-btn");

  // 1. Get active tab
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // 2. Load stored stats & enabled state
  const { enabled = true, totalBlocked = 0, tabStats = {} } =
    await chrome.storage.local.get(["enabled", "totalBlocked", "tabStats"]);

  toggleEl.checked = enabled;
  statusTextEl.textContent = enabled ? "Protection active" : "Protection paused";
  totalCountEl.textContent = totalBlocked;

  const currentTabData = activeTab ? tabStats[activeTab.id] : null;
  if (currentTabData && currentTabData.stripped.length > 0) {
    tabCountEl.textContent = currentTabData.stripped.length;
    strippedListEl.innerHTML = "";
    for (const param of currentTabData.stripped) {
      const pill = document.createElement("span");
      pill.className = "pill";
      pill.textContent = param;
      strippedListEl.appendChild(pill);
    }
  }

  // 3. Handle enable/disable toggle
  toggleEl.addEventListener("change", async () => {
    const isEnabled = toggleEl.checked;
    await chrome.storage.local.set({ enabled: isEnabled });
    statusTextEl.textContent = isEnabled ? "Protection active" : "Protection paused";
    chrome.runtime.sendMessage({ type: "TOGGLE_ENABLED", enabled: isEnabled });
  });

  // 4. Handle reset button
  resetBtn.addEventListener("click", async () => {
    await chrome.storage.local.set({ totalBlocked: 0, tabStats: {} });
    tabCountEl.textContent = "0";
    totalCountEl.textContent = "0";
    strippedListEl.innerHTML = '<span class="empty-msg">No tracking parameters detected.</span>';
    if (activeTab) {
      chrome.action.setBadgeText({ tabId: activeTab.id, text: "" });
    }
  });
});
// AI Tab Manager - Enhanced Background Service Worker

// Tab categorization using AI-based heuristics
class TabAnalyzer {
  constructor() {
    this.categories = {
      social: ['facebook', 'twitter', 'linkedin', 'instagram', 'reddit', 'tiktok', 'whatsapp', 'telegram'],
      development: ['github', 'stackoverflow', 'gitlab', 'codepen', 'repl.it', 'localhost', 'dev.to', 'hackernoon'],
      productivity: ['docs.google', 'notion', 'trello', 'asana', 'slack', 'teams', 'monday', 'airtable'],
      shopping: ['amazon', 'ebay', 'etsy', 'shopify', 'aliexpress', 'walmart', 'target'],
      news: ['news', 'bbc', 'cnn', 'reuters', 'nytimes', 'theguardian', 'techcrunch'],
      video: ['youtube', 'vimeo', 'netflix', 'twitch', 'disney', 'hulu', 'primevideo'],
      research: ['wikipedia', 'scholar', 'arxiv', 'researchgate', 'jstor', 'pubmed'],
      finance: ['paypal', 'stripe', 'bank', 'finance', 'investing', 'coinbase', 'robinhood'],
      entertainment: ['reddit', 'imgur', 'spotify', 'soundcloud', 'gaming', 'steam', 'twitch']
    };

    this.distractionCategories = ['social', 'entertainment', 'video', 'shopping'];
  }

  categorizeTab(tab) {
    const url = tab.url.toLowerCase();
    const title = tab.title.toLowerCase();

    for (const [category, keywords] of Object.entries(this.categories)) {
      for (const keyword of keywords) {
        if (url.includes(keyword) || title.includes(keyword)) {
          return category;
        }
      }
    }

    return 'other';
  }

  isDistraction(tab) {
    const category = this.categorizeTab(tab);
    return this.distractionCategories.includes(category);
  }

  analyzeTabUsage(tab, metadata = {}) {
    return {
      id: tab.id,
      url: tab.url,
      title: tab.title,
      category: this.categorizeTab(tab),
      pinned: tab.pinned,
      active: tab.active,
      windowId: tab.windowId,
      index: tab.index,
      isDistraction: this.isDistraction(tab),
      ...metadata
    };
  }

  // Generate intelligent group names based on tab content
  generateGroupName(tabs) {
    if (!tabs || tabs.length === 0) return 'Empty Group';

    // Extract common keywords from titles
    const titles = tabs.map(t => t.title || '').join(' ');
    const words = titles.toLowerCase()
      .split(/\s+/)
      .filter(w => w.length > 4 && !this.isCommonWord(w));

    // Count word frequency
    const wordFreq = {};
    words.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });

    // Get most common meaningful word
    const sortedWords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    if (sortedWords.length > 0 && sortedWords[0][1] > 1) {
      const keyword = sortedWords[0][0];
      return this.capitalizeFirst(keyword) + ' Research';
    }

    // Fallback to category-based naming
    const category = this.categorizeTab(tabs[0]);
    const categoryNames = {
      development: 'Coding & Dev',
      social: 'Social Media',
      shopping: 'Shopping',
      news: 'News & Articles',
      video: 'Videos & Media',
      productivity: 'Work & Productivity',
      research: 'Research',
      finance: 'Finance & Banking',
      entertainment: 'Entertainment',
      other: 'Miscellaneous'
    };

    return categoryNames[category] || 'Tab Group';
  }

  isCommonWord(word) {
    const common = ['the', 'and', 'for', 'that', 'this', 'with', 'from', 'have', 'been',
                   'page', 'home', 'site', 'website', 'https', 'http', 'www'];
    return common.includes(word);
  }

  capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Generate AI summary of tab content (placeholder for now)
  generateTabSummary(tab) {
    const category = this.categorizeTab(tab);
    const domain = new URL(tab.url).hostname;

    return {
      title: tab.title,
      url: tab.url,
      category: category,
      domain: domain,
      summary: `${category.charAt(0).toUpperCase() + category.slice(1)} page from ${domain}`,
      timestamp: Date.now()
    };
  }
}

// Tab activity tracker
class TabActivityTracker {
  constructor() {
    this.init();
  }

  async init() {
    const data = await chrome.storage.local.get(['tabActivity', 'tabMemory']);
    this.activity = data.tabActivity || {};
    this.memory = data.tabMemory || [];
  }

  async trackTabActivation(tabId) {
    this.activity[tabId] = {
      lastActive: Date.now(),
      activationCount: (this.activity[tabId]?.activationCount || 0) + 1
    };
    await this.save();
  }

  async trackTabCreation(tabId) {
    this.activity[tabId] = {
      created: Date.now(),
      lastActive: Date.now(),
      activationCount: 1
    };
    await this.save();
  }

  async trackTabRemoval(tabId) {
    delete this.activity[tabId];
    await this.save();
  }

  getInactiveTabs(thresholdMinutes) {
    const now = Date.now();
    const threshold = thresholdMinutes * 60 * 1000;
    const inactiveTabs = [];

    for (const [tabId, data] of Object.entries(this.activity)) {
      if (now - data.lastActive > threshold) {
        inactiveTabs.push(parseInt(tabId));
      }
    }

    return inactiveTabs;
  }

  getPriorityTabs() {
    return Object.entries(this.activity)
      .map(([tabId, data]) => ({
        tabId: parseInt(tabId),
        score: data.activationCount * 10 - ((Date.now() - data.lastActive) / 60000) // Score based on usage and recency
      }))
      .sort((a, b) => b.score - a.score);
  }

  async saveToMemory(tabSummary) {
    this.memory.unshift(tabSummary);
    // Keep last 100 closed tabs in memory
    if (this.memory.length > 100) {
      this.memory = this.memory.slice(0, 100);
    }
    await this.save();
  }

  async searchMemory(query) {
    const lowerQuery = query.toLowerCase();
    return this.memory.filter(item =>
      item.title.toLowerCase().includes(lowerQuery) ||
      item.url.toLowerCase().includes(lowerQuery) ||
      item.summary.toLowerCase().includes(lowerQuery)
    );
  }

  async save() {
    await chrome.storage.local.set({
      tabActivity: this.activity,
      tabMemory: this.memory
    });
  }
}

// Enhanced Tab Manager with AI capabilities
class AITabManager {
  constructor() {
    this.analyzer = new TabAnalyzer();
    this.tracker = new TabActivityTracker();
    this.focusMode = null;
    this.init();
    this.setupEventListeners();
  }

  async init() {
    const data = await chrome.storage.local.get(['tabGroups', 'preferences', 'workHours']);
    this.savedGroups = data.tabGroups || {};
    this.preferences = data.preferences || {
      autoGroup: false,
      duplicateDetection: true,
      autoCloseInactive: false,
      inactiveThreshold: 60, // minutes
      maxTabs: 50,
      enableTabLimits: false,
      enableDistrationFilter: false,
      enableMemoryMode: true
    };
    this.workHours = data.workHours || {
      enabled: false,
      start: 9,
      end: 17,
      days: [1, 2, 3, 4, 5] // Monday to Friday
    };

    // Start periodic cleanup if enabled
    if (this.preferences.autoCloseInactive) {
      this.startPeriodicCleanup();
    }
  }

  setupEventListeners() {
    // Track tab activation
    chrome.tabs.onActivated.addListener(async (activeInfo) => {
      await this.tracker.trackTabActivation(activeInfo.tabId);
    });

    // Track tab creation
    chrome.tabs.onCreated.addListener(async (tab) => {
      await this.tracker.trackTabCreation(tab.id);
      await this.checkTabLimits();
    });

    // Track tab removal
    chrome.tabs.onRemoved.addListener(async (tabId, removeInfo) => {
      await this.tracker.trackTabRemoval(tabId);
    });
  }

  async getAllTabs() {
    return await chrome.tabs.query({});
  }

  async getTabsByWindow(windowId) {
    return await chrome.tabs.query({ windowId });
  }

  async groupTabsByCategory() {
    const tabs = await this.getAllTabs();
    const grouped = {};

    tabs.forEach(tab => {
      const analysis = this.analyzer.analyzeTabUsage(tab);
      if (!grouped[analysis.category]) {
        grouped[analysis.category] = [];
      }
      grouped[analysis.category].push(analysis);
    });

    return grouped;
  }

  async autoGroupTabs() {
    const grouped = await this.groupTabsByCategory();
    const colors = ['blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];
    let colorIndex = 0;

    for (const [category, tabs] of Object.entries(grouped)) {
      if (tabs.length > 1) {
        const tabIds = tabs.map(t => t.id);
        try {
          const group = await chrome.tabs.group({ tabIds });
          const groupName = this.analyzer.generateGroupName(tabs);
          await chrome.tabGroups.update(group, {
            title: groupName,
            color: colors[colorIndex % colors.length]
          });
          colorIndex++;
        } catch (error) {
          console.error(`Error grouping ${category} tabs:`, error);
        }
      }
    }
  }

  async findDuplicateTabs() {
    const tabs = await this.getAllTabs();
    const urlMap = {};
    const duplicates = [];

    tabs.forEach(tab => {
      const url = tab.url;
      if (urlMap[url]) {
        duplicates.push({
          original: urlMap[url],
          duplicate: tab
        });
      } else {
        urlMap[url] = tab;
      }
    });

    return duplicates;
  }

  async closeDuplicateTabs() {
    const duplicates = await this.findDuplicateTabs();
    const tabsToClose = duplicates.map(d => d.duplicate.id);

    if (tabsToClose.length > 0) {
      // Save to memory if enabled
      if (this.preferences.enableMemoryMode) {
        for (const dup of duplicates) {
          const summary = this.analyzer.generateTabSummary(dup.duplicate);
          await this.tracker.saveToMemory(summary);
        }
      }
      await chrome.tabs.remove(tabsToClose);
    }

    return tabsToClose.length;
  }

  async closeInactiveTabs() {
    const inactiveTabIds = this.tracker.getInactiveTabs(this.preferences.inactiveThreshold);
    const tabs = await this.getAllTabs();
    const tabsToClose = tabs.filter(t =>
      inactiveTabIds.includes(t.id) &&
      !t.pinned &&
      !t.active &&
      !t.audible
    );

    if (tabsToClose.length > 0) {
      // Save to memory if enabled
      if (this.preferences.enableMemoryMode) {
        for (const tab of tabsToClose) {
          const summary = this.analyzer.generateTabSummary(tab);
          await this.tracker.saveToMemory(summary);
        }
      }

      const tabIds = tabsToClose.map(t => t.id);
      await chrome.tabs.remove(tabIds);
      return tabIds.length;
    }

    return 0;
  }

  async checkTabLimits() {
    if (!this.preferences.enableTabLimits) return;

    const tabs = await this.getAllTabs();
    if (tabs.length >= this.preferences.maxTabs) {
      // Find least used tabs
      const priorityTabs = this.tracker.getPriorityTabs();
      const leastUsedTabId = priorityTabs[priorityTabs.length - 1]?.tabId;

      if (leastUsedTabId) {
        const tab = tabs.find(t => t.id === leastUsedTabId);
        if (tab && !tab.pinned && !tab.active) {
          // Save to memory before closing
          if (this.preferences.enableMemoryMode) {
            const summary = this.analyzer.generateTabSummary(tab);
            await this.tracker.saveToMemory(summary);
          }
          await chrome.tabs.remove(leastUsedTabId);
        }
      }
    }
  }

  async enableFocusMode(category) {
    const tabs = await this.getAllTabs();
    const tabsToHide = [];

    for (const tab of tabs) {
      const tabCategory = this.analyzer.categorizeTab(tab);
      if (tabCategory !== category && !tab.pinned && !tab.active) {
        tabsToHide.push(tab.id);
      }
    }

    this.focusMode = {
      category,
      hiddenTabs: tabsToHide
    };

    // Note: Chrome doesn't support hiding tabs, so we group them instead
    if (tabsToHide.length > 0) {
      try {
        const group = await chrome.tabs.group({ tabIds: tabsToHide });
        await chrome.tabGroups.update(group, {
          title: '🔕 Hidden (Focus Mode)',
          color: 'grey',
          collapsed: true
        });
      } catch (error) {
        console.error('Error enabling focus mode:', error);
      }
    }

    return tabsToHide.length;
  }

  async disableFocusMode() {
    if (!this.focusMode) return;

    // Ungroup hidden tabs
    try {
      const groups = await chrome.tabGroups.query({});
      for (const group of groups) {
        if (group.title === '🔕 Hidden (Focus Mode)') {
          await chrome.tabs.ungroup(this.focusMode.hiddenTabs);
        }
      }
    } catch (error) {
      console.error('Error disabling focus mode:', error);
    }

    this.focusMode = null;
  }

  async checkDistractionFilter() {
    if (!this.preferences.enableDistrationFilter || !this.workHours.enabled) {
      return { filtered: false };
    }

    const now = new Date();
    const currentHour = now.getHours();
    const currentDay = now.getDay();

    // Check if we're in work hours
    const isWorkTime = this.workHours.days.includes(currentDay) &&
                       currentHour >= this.workHours.start &&
                       currentHour < this.workHours.end;

    if (!isWorkTime) return { filtered: false };

    const tabs = await this.getAllTabs();
    const distractionTabs = tabs.filter(t =>
      this.analyzer.isDistraction(t) &&
      !t.pinned &&
      !t.active
    );

    if (distractionTabs.length > 0) {
      // Save to memory before closing
      if (this.preferences.enableMemoryMode) {
        for (const tab of distractionTabs) {
          const summary = this.analyzer.generateTabSummary(tab);
          await this.tracker.saveToMemory(summary);
        }
      }

      const tabIds = distractionTabs.map(t => t.id);
      await chrome.tabs.remove(tabIds);
      return { filtered: true, count: tabIds.length };
    }

    return { filtered: false, count: 0 };
  }

  async findRelatedTabs(currentTab) {
    const tabs = await this.getAllTabs();
    const currentCategory = this.analyzer.categorizeTab(currentTab);
    const currentDomain = new URL(currentTab.url).hostname;

    const related = [];

    for (const tab of tabs) {
      if (tab.id === currentTab.id) continue;

      const tabCategory = this.analyzer.categorizeTab(tab);
      const tabDomain = new URL(tab.url).hostname;

      // Check for related tabs
      let score = 0;
      if (tabCategory === currentCategory) score += 3;
      if (tabDomain === currentDomain) score += 5;

      // Check for common keywords in titles
      const currentWords = currentTab.title.toLowerCase().split(/\s+/);
      const tabWords = tab.title.toLowerCase().split(/\s+/);
      const commonWords = currentWords.filter(w =>
        w.length > 4 &&
        tabWords.includes(w) &&
        !this.analyzer.isCommonWord(w)
      );
      score += commonWords.length * 2;

      if (score >= 3) {
        related.push({
          tab,
          score,
          reason: this.getRelationReason(score, tabCategory, currentCategory, tabDomain, currentDomain)
        });
      }
    }

    return related.sort((a, b) => b.score - a.score).slice(0, 5);
  }

  getRelationReason(score, tabCat, currentCat, tabDomain, currentDomain) {
    if (tabDomain === currentDomain) return 'Same website';
    if (tabCat === currentCat) return 'Same category';
    return 'Related content';
  }

  async getPriorityTabs() {
    const tabs = await this.getAllTabs();
    const priorities = this.tracker.getPriorityTabs();

    return tabs
      .map(tab => {
        const priority = priorities.find(p => p.tabId === tab.id);
        return {
          ...tab,
          priorityScore: priority?.score || 0
        };
      })
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }

  startPeriodicCleanup() {
    // Run cleanup every 30 minutes
    setInterval(async () => {
      await this.closeInactiveTabs();
      await this.checkDistractionFilter();
    }, 30 * 60 * 1000);
  }

  async searchTabs(query) {
    const tabs = await this.getAllTabs();
    const lowerQuery = query.toLowerCase();

    return tabs.filter(tab =>
      tab.title.toLowerCase().includes(lowerQuery) ||
      tab.url.toLowerCase().includes(lowerQuery)
    );
  }

  async saveTabSession(sessionName) {
    const tabs = await this.getAllTabs();
    const session = {
      name: sessionName,
      timestamp: Date.now(),
      tabs: tabs.map(tab => ({
        url: tab.url,
        title: tab.title,
        pinned: tab.pinned
      }))
    };

    const { sessions = [] } = await chrome.storage.local.get(['sessions']);
    sessions.push(session);
    await chrome.storage.local.set({ sessions });

    return session;
  }

  async restoreTabSession(sessionName) {
    const { sessions = [] } = await chrome.storage.local.get(['sessions']);
    const session = sessions.find(s => s.name === sessionName);

    if (session) {
      for (const tab of session.tabs) {
        await chrome.tabs.create({ url: tab.url, pinned: tab.pinned });
      }
    }

    return session;
  }

  async getTabStatistics() {
    const tabs = await this.getAllTabs();
    const grouped = await this.groupTabsByCategory();
    const priorities = await this.getPriorityTabs();

    return {
      total: tabs.length,
      byCategory: Object.keys(grouped).reduce((acc, cat) => {
        acc[cat] = grouped[cat].length;
        return acc;
      }, {}),
      pinned: tabs.filter(t => t.pinned).length,
      audible: tabs.filter(t => t.audible).length,
      windows: new Set(tabs.map(t => t.windowId)).size,
      inactive: this.tracker.getInactiveTabs(this.preferences.inactiveThreshold).length,
      topPriority: priorities.slice(0, 5),
      memorySize: this.tracker.memory.length
    };
  }

  async updatePreferences(newPreferences) {
    this.preferences = { ...this.preferences, ...newPreferences };
    await chrome.storage.local.set({ preferences: this.preferences });

    // Restart periodic cleanup if needed
    if (this.preferences.autoCloseInactive) {
      this.startPeriodicCleanup();
    }
  }

  async updateWorkHours(newWorkHours) {
    this.workHours = { ...this.workHours, ...newWorkHours };
    await chrome.storage.local.set({ workHours: this.workHours });
  }
}

// Initialize the AI Tab Manager
const tabManager = new AITabManager();

// Message handler for popup communication
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    try {
      switch (request.action) {
        case 'getAllTabs':
          const tabs = await tabManager.getAllTabs();
          sendResponse({ success: true, data: tabs });
          break;

        case 'groupByCategory':
          await tabManager.autoGroupTabs();
          sendResponse({ success: true });
          break;

        case 'findDuplicates':
          const duplicates = await tabManager.findDuplicateTabs();
          sendResponse({ success: true, data: duplicates });
          break;

        case 'closeDuplicates':
          const count = await tabManager.closeDuplicateTabs();
          sendResponse({ success: true, count });
          break;

        case 'closeInactive':
          const inactiveCount = await tabManager.closeInactiveTabs();
          sendResponse({ success: true, count: inactiveCount });
          break;

        case 'enableFocusMode':
          const hiddenCount = await tabManager.enableFocusMode(request.category);
          sendResponse({ success: true, count: hiddenCount });
          break;

        case 'disableFocusMode':
          await tabManager.disableFocusMode();
          sendResponse({ success: true });
          break;

        case 'findRelatedTabs':
          const related = await tabManager.findRelatedTabs(request.tab);
          sendResponse({ success: true, data: related });
          break;

        case 'getPriorityTabs':
          const priorities = await tabManager.getPriorityTabs();
          sendResponse({ success: true, data: priorities });
          break;

        case 'searchMemory':
          const memoryResults = await tabManager.tracker.searchMemory(request.query);
          sendResponse({ success: true, data: memoryResults });
          break;

        case 'searchTabs':
          const results = await tabManager.searchTabs(request.query);
          sendResponse({ success: true, data: results });
          break;

        case 'getStatistics':
          const stats = await tabManager.getTabStatistics();
          sendResponse({ success: true, data: stats });
          break;

        case 'saveSession':
          const session = await tabManager.saveTabSession(request.sessionName);
          sendResponse({ success: true, data: session });
          break;

        case 'restoreSession':
          const restored = await tabManager.restoreTabSession(request.sessionName);
          sendResponse({ success: true, data: restored });
          break;

        case 'getSessions':
          const { sessions = [] } = await chrome.storage.local.get(['sessions']);
          sendResponse({ success: true, data: sessions });
          break;

        case 'getPreferences':
          sendResponse({ success: true, data: tabManager.preferences });
          break;

        case 'updatePreferences':
          await tabManager.updatePreferences(request.preferences);
          sendResponse({ success: true });
          break;

        case 'getWorkHours':
          sendResponse({ success: true, data: tabManager.workHours });
          break;

        case 'updateWorkHours':
          await tabManager.updateWorkHours(request.workHours);
          sendResponse({ success: true });
          break;

        case 'checkDistractionFilter':
          const filterResult = await tabManager.checkDistractionFilter();
          sendResponse({ success: true, data: filterResult });
          break;

        case 'getTabSummary':
          const summary = tabManager.analyzer.generateTabSummary(request.tab);
          sendResponse({ success: true, data: summary });
          break;

        case 'switchToTab':
          await chrome.tabs.update(request.tabId, { active: true });
          await chrome.windows.update(request.windowId, { focused: true });
          sendResponse({ success: true });
          break;

        case 'closeTab':
          await chrome.tabs.remove(request.tabId);
          sendResponse({ success: true });
          break;

        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ success: false, error: error.message });
    }
  })();

  return true; // Keep the message channel open for async response
});

// Auto-group tabs on installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('AI Tab Manager Enhanced installed');
});

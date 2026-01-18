// AI Tab Manager - Enhanced Popup UI Controller

class TabManagerUI {
  constructor() {
    this.tabs = [];
    this.sessions = [];
    this.memory = [];
    this.preferences = {};
    this.workHours = {};
    this.currentView = 'open'; // 'open' or 'memory'
    this.focusModeActive = false;
    this.init();
  }

  async init() {
    this.bindElements();
    this.attachEventListeners();
    await this.loadData();
  }

  bindElements() {
    // Main view elements
    this.searchInput = document.getElementById('searchInput');
    this.searchOpenTab = document.getElementById('searchOpenTab');
    this.searchMemoryTab = document.getElementById('searchMemoryTab');
    this.tabsList = document.getElementById('tabsList');
    this.memoryList = document.getElementById('memoryList');
    this.sessionsList = document.getElementById('sessionsList');
    this.relatedList = document.getElementById('relatedList');

    // Stat elements
    this.totalTabsEl = document.getElementById('totalTabs');
    this.inactiveTabsEl = document.getElementById('inactiveTabs');
    this.duplicateTabsEl = document.getElementById('duplicateTabs');
    this.memoryCountEl = document.getElementById('memoryCount');

    // Button elements
    this.groupByCategoryBtn = document.getElementById('groupByCategory');
    this.closeDuplicatesBtn = document.getElementById('closeDuplicates');
    this.closeInactiveBtn = document.getElementById('closeInactive');
    this.focusModeBtn = document.getElementById('focusMode');
    this.saveSessionBtn = document.getElementById('saveSession');
    this.priorityViewBtn = document.getElementById('priorityView');

    // Count badges
    this.tabCountEl = document.getElementById('tabCount');
    this.memoryCountBadgeEl = document.getElementById('memoryCountBadge');
    this.sessionCountEl = document.getElementById('sessionCount');

    // Settings elements
    this.settingsToggle = document.getElementById('settingsToggle');
    this.mainView = document.getElementById('mainView');
    this.settingsView = document.getElementById('settingsView');
    this.backToMain = document.getElementById('backToMain');
    this.saveSettingsBtn = document.getElementById('saveSettings');

    // Settings inputs
    this.enableTabLimits = document.getElementById('enableTabLimits');
    this.maxTabsInput = document.getElementById('maxTabs');
    this.autoCloseInactive = document.getElementById('autoCloseInactive');
    this.inactiveThresholdInput = document.getElementById('inactiveThreshold');
    this.enableMemoryMode = document.getElementById('enableMemoryMode');
    this.enableDistractionFilter = document.getElementById('enableDistractionFilter');
    this.workStartInput = document.getElementById('workStart');
    this.workEndInput = document.getElementById('workEnd');
    this.autoGroup = document.getElementById('autoGroup');
    this.duplicateDetection = document.getElementById('duplicateDetection');

    // Sections
    this.tabsSection = document.querySelector('.tabs-section');
    this.memorySection = document.querySelector('.memory-section');
    this.relatedSection = document.querySelector('.related-section');

    this.focusModeIndicator = document.getElementById('focusModeIndicator');
    this.closeRelatedBtn = document.getElementById('closeRelated');
  }

  attachEventListeners() {
    // Search
    this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
    this.searchOpenTab.addEventListener('click', () => this.switchSearchView('open'));
    this.searchMemoryTab.addEventListener('click', () => this.switchSearchView('memory'));

    // Actions
    this.groupByCategoryBtn.addEventListener('click', () => this.handleGroupByCategory());
    this.closeDuplicatesBtn.addEventListener('click', () => this.handleCloseDuplicates());
    this.closeInactiveBtn.addEventListener('click', () => this.handleCloseInactive());
    this.focusModeBtn.addEventListener('click', () => this.handleFocusMode());
    this.saveSessionBtn.addEventListener('click', () => this.handleSaveSession());
    this.priorityViewBtn.addEventListener('click', () => this.handlePriorityView());

    // Settings
    this.settingsToggle.addEventListener('click', () => this.showSettings());
    this.backToMain.addEventListener('click', () => this.showMain());
    this.saveSettingsBtn.addEventListener('click', () => this.handleSaveSettings());

    // Settings toggles
    this.enableTabLimits.addEventListener('change', (e) => {
      document.getElementById('maxTabsSetting').style.display = e.target.checked ? 'flex' : 'none';
    });
    this.autoCloseInactive.addEventListener('change', (e) => {
      document.getElementById('inactiveThresholdSetting').style.display = e.target.checked ? 'flex' : 'none';
    });
    this.enableDistractionFilter.addEventListener('change', (e) => {
      document.getElementById('workHoursSettings').style.display = e.target.checked ? 'block' : 'none';
    });

    // Related section
    if (this.closeRelatedBtn) {
      this.closeRelatedBtn.addEventListener('click', () => {
        this.relatedSection.style.display = 'none';
      });
    }
  }

  async loadData() {
    await Promise.all([
      this.loadTabs(),
      this.loadStatistics(),
      this.loadSessions(),
      this.loadPreferences()
    ]);
  }

  async loadTabs() {
    try {
      const response = await this.sendMessage({ action: 'getAllTabs' });
      if (response.success) {
        this.tabs = response.data;
        this.renderTabs(this.tabs);
        this.tabCountEl.textContent = this.tabs.length;
      }
    } catch (error) {
      console.error('Error loading tabs:', error);
      this.showError('Failed to load tabs');
    }
  }

  async loadStatistics() {
    try {
      const [statsResponse, duplicatesResponse] = await Promise.all([
        this.sendMessage({ action: 'getStatistics' }),
        this.sendMessage({ action: 'findDuplicates' })
      ]);

      if (statsResponse.success) {
        const stats = statsResponse.data;
        this.totalTabsEl.textContent = stats.total;
        this.inactiveTabsEl.textContent = stats.inactive || 0;
        this.memoryCountEl.textContent = stats.memorySize || 0;
        this.memoryCountBadgeEl.textContent = stats.memorySize || 0;
      }

      if (duplicatesResponse.success) {
        this.duplicateTabsEl.textContent = duplicatesResponse.data.length;
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  }

  async loadSessions() {
    try {
      const response = await this.sendMessage({ action: 'getSessions' });
      if (response.success) {
        this.sessions = response.data;
        this.renderSessions(this.sessions);
        this.sessionCountEl.textContent = this.sessions.length;
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  }

  async loadMemory() {
    try {
      const response = await this.sendMessage({ action: 'searchMemory', query: '' });
      if (response.success) {
        this.memory = response.data;
        this.renderMemory(this.memory);
      }
    } catch (error) {
      console.error('Error loading memory:', error);
    }
  }

  async loadPreferences() {
    try {
      const [prefsResponse, workHoursResponse] = await Promise.all([
        this.sendMessage({ action: 'getPreferences' }),
        this.sendMessage({ action: 'getWorkHours' })
      ]);

      if (prefsResponse.success) {
        this.preferences = prefsResponse.data;
        this.populateSettingsForm();
      }

      if (workHoursResponse.success) {
        this.workHours = workHoursResponse.data;
        this.populateWorkHours();
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  }

  populateSettingsForm() {
    this.enableTabLimits.checked = this.preferences.enableTabLimits || false;
    this.maxTabsInput.value = this.preferences.maxTabs || 50;
    this.autoCloseInactive.checked = this.preferences.autoCloseInactive || false;
    this.inactiveThresholdInput.value = this.preferences.inactiveThreshold || 60;
    this.enableMemoryMode.checked = this.preferences.enableMemoryMode !== false;
    this.enableDistractionFilter.checked = this.preferences.enableDistrationFilter || false;
    this.autoGroup.checked = this.preferences.autoGroup || false;
    this.duplicateDetection.checked = this.preferences.duplicateDetection !== false;

    // Show/hide conditional settings
    document.getElementById('maxTabsSetting').style.display = this.enableTabLimits.checked ? 'flex' : 'none';
    document.getElementById('inactiveThresholdSetting').style.display = this.autoCloseInactive.checked ? 'flex' : 'none';
    document.getElementById('workHoursSettings').style.display = this.enableDistractionFilter.checked ? 'block' : 'none';
  }

  populateWorkHours() {
    this.workStartInput.value = this.workHours.start || 9;
    this.workEndInput.value = this.workHours.end || 17;

    const workDays = this.workHours.days || [1, 2, 3, 4, 5];
    document.querySelectorAll('.work-day').forEach(checkbox => {
      checkbox.checked = workDays.includes(parseInt(checkbox.value));
    });
  }

  switchSearchView(view) {
    this.currentView = view;

    if (view === 'open') {
      this.searchOpenTab.classList.add('active');
      this.searchMemoryTab.classList.remove('active');
      this.tabsSection.style.display = 'block';
      this.memorySection.style.display = 'none';
      this.renderTabs(this.tabs);
    } else {
      this.searchOpenTab.classList.remove('active');
      this.searchMemoryTab.classList.add('active');
      this.tabsSection.style.display = 'none';
      this.memorySection.style.display = 'block';
      this.loadMemory();
    }
  }

  renderTabs(tabs) {
    if (tabs.length === 0) {
      this.tabsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📭</div>
          <div class="empty-state-text">No tabs found</div>
        </div>
      `;
      return;
    }

    this.tabsList.innerHTML = tabs.map(tab => this.createTabElement(tab)).join('');

    // Attach click handlers
    this.tabsList.querySelectorAll('.tab-item').forEach((el, index) => {
      el.addEventListener('click', (e) => {
        if (!e.target.classList.contains('tab-close')) {
          this.handleTabClick(tabs[index]);
        }
      });

      // Show related tabs on right-click
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.showRelatedTabs(tabs[index]);
      });
    });

    this.tabsList.querySelectorAll('.tab-close').forEach((el, index) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleTabClose(tabs[index]);
      });
    });
  }

  createTabElement(tab) {
    const category = this.categorizeTab(tab);
    const categoryEmoji = this.getCategoryEmoji(category);
    const favicon = this.getFavicon(tab.url);

    return `
      <div class="tab-item" data-tab-id="${tab.id}" title="Right-click for related tabs">
        <img src="${favicon}" class="tab-icon" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22><text y=%2212%22 font-size=%2212%22>📄</text></svg>'">
        <div class="tab-info">
          <div class="tab-title">${this.escapeHtml(tab.title || 'Untitled')}</div>
          <div class="tab-url">${this.escapeHtml(this.shortenUrl(tab.url))}</div>
        </div>
        <span class="tab-category">${categoryEmoji} ${category}</span>
        <button class="tab-close">×</button>
      </div>
    `;
  }

  renderMemory(memory) {
    if (memory.length === 0) {
      this.memoryList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🧠</div>
          <div class="empty-state-text">No closed tabs in memory</div>
        </div>
      `;
      return;
    }

    this.memoryList.innerHTML = memory.map(item => `
      <div class="memory-item" data-url="${this.escapeHtml(item.url)}">
        <div class="tab-info">
          <div class="tab-title">${this.escapeHtml(item.title)}</div>
          <div class="tab-url">${this.escapeHtml(this.shortenUrl(item.url))}</div>
        </div>
        <div class="memory-summary">${this.escapeHtml(item.summary)}</div>
        <div class="memory-timestamp">${this.formatDate(item.timestamp)}</div>
      </div>
    `).join('');

    // Attach click handlers to restore tabs
    this.memoryList.querySelectorAll('.memory-item').forEach(el => {
      el.addEventListener('click', () => {
        const url = el.dataset.url;
        chrome.tabs.create({ url });
        this.showSuccess('Tab restored from memory');
      });
    });
  }

  renderSessions(sessions) {
    if (sessions.length === 0) {
      this.sessionsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-text">No saved sessions</div>
        </div>
      `;
      return;
    }

    this.sessionsList.innerHTML = sessions.map((session, index) => `
      <div class="session-item" data-session-index="${index}">
        <div class="session-name">${this.escapeHtml(session.name)}</div>
        <div class="session-meta">
          ${session.tabs.length} tabs • ${this.formatDate(session.timestamp)}
        </div>
      </div>
    `).join('');

    // Attach click handlers
    this.sessionsList.querySelectorAll('.session-item').forEach((el, index) => {
      el.addEventListener('click', () => this.handleRestoreSession(sessions[index]));
    });
  }

  async showRelatedTabs(tab) {
    try {
      const response = await this.sendMessage({ action: 'findRelatedTabs', tab });
      if (response.success && response.data.length > 0) {
        this.relatedSection.style.display = 'block';
        this.relatedList.innerHTML = response.data.map(item => `
          <div class="tab-item" data-tab-id="${item.tab.id}">
            <img src="${this.getFavicon(item.tab.url)}" class="tab-icon">
            <div class="tab-info">
              <div class="tab-title">${this.escapeHtml(item.tab.title)}</div>
              <div class="tab-url">${item.reason}</div>
            </div>
          </div>
        `).join('');

        // Attach click handlers
        this.relatedList.querySelectorAll('.tab-item').forEach((el, index) => {
          el.addEventListener('click', () => {
            this.handleTabClick(response.data[index].tab);
          });
        });
      }
    } catch (error) {
      console.error('Error finding related tabs:', error);
    }
  }

  async handleSearch(query) {
    if (!query.trim()) {
      if (this.currentView === 'open') {
        this.renderTabs(this.tabs);
      } else {
        await this.loadMemory();
      }
      return;
    }

    try {
      const action = this.currentView === 'open' ? 'searchTabs' : 'searchMemory';
      const response = await this.sendMessage({ action, query });
      if (response.success) {
        if (this.currentView === 'open') {
          this.renderTabs(response.data);
        } else {
          this.renderMemory(response.data);
        }
      }
    } catch (error) {
      console.error('Error searching:', error);
    }
  }

  async handleGroupByCategory() {
    try {
      this.groupByCategoryBtn.disabled = true;
      this.groupByCategoryBtn.textContent = '⏳ Grouping...';

      const response = await this.sendMessage({ action: 'groupByCategory' });

      if (response.success) {
        this.showSuccess('Tabs grouped with smart names!');
        await this.loadData();
      }
    } catch (error) {
      console.error('Error grouping tabs:', error);
      this.showError('Failed to group tabs');
    } finally {
      this.groupByCategoryBtn.disabled = false;
      this.groupByCategoryBtn.textContent = '📁 Smart Group';
    }
  }

  async handleCloseDuplicates() {
    try {
      this.closeDuplicatesBtn.disabled = true;
      this.closeDuplicatesBtn.textContent = '⏳ Closing...';

      const response = await this.sendMessage({ action: 'closeDuplicates' });

      if (response.success) {
        this.showSuccess(`Closed ${response.count} duplicate tab(s)!`);
        await this.loadData();
      }
    } catch (error) {
      console.error('Error closing duplicates:', error);
      this.showError('Failed to close duplicates');
    } finally {
      this.closeDuplicatesBtn.disabled = false;
      this.closeDuplicatesBtn.textContent = '🗑️ Duplicates';
    }
  }

  async handleCloseInactive() {
    const threshold = this.preferences.inactiveThreshold || 60;
    if (!confirm(`Close tabs inactive for more than ${threshold} minutes?`)) {
      return;
    }

    try {
      this.closeInactiveBtn.disabled = true;
      this.closeInactiveBtn.textContent = '⏳ Closing...';

      const response = await this.sendMessage({ action: 'closeInactive' });

      if (response.success) {
        this.showSuccess(`Closed ${response.count} inactive tab(s)!`);
        await this.loadData();
      }
    } catch (error) {
      console.error('Error closing inactive tabs:', error);
      this.showError('Failed to close inactive tabs');
    } finally {
      this.closeInactiveBtn.disabled = false;
      this.closeInactiveBtn.textContent = '⏰ Inactive';
    }
  }

  async handleFocusMode() {
    if (this.focusModeActive) {
      // Disable focus mode
      try {
        await this.sendMessage({ action: 'disableFocusMode' });
        this.focusModeActive = false;
        this.focusModeBtn.textContent = '🎯 Focus';
        this.focusModeIndicator.style.display = 'none';
        this.showSuccess('Focus mode disabled');
        await this.loadData();
      } catch (error) {
        console.error('Error disabling focus mode:', error);
      }
    } else {
      // Enable focus mode - ask for category
      const categories = ['development', 'productivity', 'research', 'news', 'other'];
      const category = prompt(`Enter category to focus on:\n${categories.join(', ')}`);

      if (!category) return;

      try {
        this.focusModeBtn.disabled = true;
        const response = await this.sendMessage({ action: 'enableFocusMode', category: category.toLowerCase() });

        if (response.success) {
          this.focusModeActive = true;
          this.focusModeBtn.textContent = '🎯 Focused';
          this.focusModeIndicator.style.display = 'inline';
          this.showSuccess(`Focus mode enabled for ${category}! ${response.count} tabs hidden.`);
          await this.loadData();
        }
      } catch (error) {
        console.error('Error enabling focus mode:', error);
        this.showError('Failed to enable focus mode');
      } finally {
        this.focusModeBtn.disabled = false;
      }
    }
  }

  async handlePriorityView() {
    try {
      const response = await this.sendMessage({ action: 'getPriorityTabs' });
      if (response.success) {
        const priorityTabs = response.data.slice(0, 10);
        this.renderTabs(priorityTabs);
        this.showSuccess('Showing top 10 priority tabs');
      }
    } catch (error) {
      console.error('Error loading priority tabs:', error);
      this.showError('Failed to load priority tabs');
    }
  }

  async handleSaveSession() {
    const sessionName = prompt('Enter a name for this session:');
    if (!sessionName) return;

    try {
      this.saveSessionBtn.disabled = true;
      this.saveSessionBtn.textContent = '⏳ Saving...';

      const response = await this.sendMessage({
        action: 'saveSession',
        sessionName
      });

      if (response.success) {
        this.showSuccess('Session saved successfully!');
        await this.loadSessions();
      }
    } catch (error) {
      console.error('Error saving session:', error);
      this.showError('Failed to save session');
    } finally {
      this.saveSessionBtn.disabled = false;
      this.saveSessionBtn.textContent = '💾 Save';
    }
  }

  async handleRestoreSession(session) {
    if (!confirm(`Restore session "${session.name}" with ${session.tabs.length} tabs?`)) {
      return;
    }

    try {
      const response = await this.sendMessage({
        action: 'restoreSession',
        sessionName: session.name
      });

      if (response.success) {
        this.showSuccess('Session restored successfully!');
        await this.loadData();
      }
    } catch (error) {
      console.error('Error restoring session:', error);
      this.showError('Failed to restore session');
    }
  }

  async handleTabClick(tab) {
    try {
      await this.sendMessage({
        action: 'switchToTab',
        tabId: tab.id,
        windowId: tab.windowId
      });
      window.close();
    } catch (error) {
      console.error('Error switching to tab:', error);
    }
  }

  async handleTabClose(tab) {
    try {
      await this.sendMessage({ action: 'closeTab', tabId: tab.id });
      await this.loadData();
    } catch (error) {
      console.error('Error closing tab:', error);
    }
  }

  showSettings() {
    this.mainView.style.display = 'none';
    this.settingsView.style.display = 'block';
  }

  showMain() {
    this.mainView.style.display = 'block';
    this.settingsView.style.display = 'none';
  }

  async handleSaveSettings() {
    try {
      const preferences = {
        enableTabLimits: this.enableTabLimits.checked,
        maxTabs: parseInt(this.maxTabsInput.value),
        autoCloseInactive: this.autoCloseInactive.checked,
        inactiveThreshold: parseInt(this.inactiveThresholdInput.value),
        enableMemoryMode: this.enableMemoryMode.checked,
        enableDistrationFilter: this.enableDistractionFilter.checked,
        autoGroup: this.autoGroup.checked,
        duplicateDetection: this.duplicateDetection.checked
      };

      const workDays = Array.from(document.querySelectorAll('.work-day:checked'))
        .map(cb => parseInt(cb.value));

      const workHours = {
        enabled: this.enableDistractionFilter.checked,
        start: parseInt(this.workStartInput.value),
        end: parseInt(this.workEndInput.value),
        days: workDays
      };

      await Promise.all([
        this.sendMessage({ action: 'updatePreferences', preferences }),
        this.sendMessage({ action: 'updateWorkHours', workHours })
      ]);

      this.showSuccess('Settings saved successfully!');
      this.preferences = preferences;
      this.workHours = workHours;
      this.showMain();
    } catch (error) {
      console.error('Error saving settings:', error);
      this.showError('Failed to save settings');
    }
  }

  categorizeTab(tab) {
    const url = tab.url.toLowerCase();
    const title = tab.title.toLowerCase();

    const categories = {
      development: ['github', 'stackoverflow', 'gitlab', 'codepen', 'localhost', 'dev.to'],
      social: ['facebook', 'twitter', 'linkedin', 'instagram', 'reddit'],
      shopping: ['amazon', 'ebay', 'etsy', 'shopify'],
      news: ['news', 'bbc', 'cnn', 'reuters'],
      video: ['youtube', 'vimeo', 'netflix', 'twitch'],
      productivity: ['docs.google', 'notion', 'trello', 'slack'],
      research: ['wikipedia', 'scholar', 'arxiv'],
      entertainment: ['spotify', 'gaming', 'steam']
    };

    for (const [category, keywords] of Object.entries(categories)) {
      for (const keyword of keywords) {
        if (url.includes(keyword) || title.includes(keyword)) {
          return category;
        }
      }
    }

    return 'other';
  }

  getCategoryEmoji(category) {
    const emojis = {
      development: '💼',
      social: '📱',
      shopping: '🛍️',
      news: '📰',
      video: '🎬',
      productivity: '✅',
      research: '📚',
      entertainment: '🎮',
      other: '📄'
    };
    return emojis[category] || '📄';
  }

  getFavicon(url) {
    try {
      const urlObj = new URL(url);
      return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=32`;
    } catch {
      return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><text y="12" font-size="12">📄</text></svg>';
    }
  }

  shortenUrl(url) {
    try {
      const urlObj = new URL(url);
      let path = urlObj.pathname;
      if (path.length > 30) {
        path = path.substring(0, 27) + '...';
      }
      return urlObj.hostname + path;
    } catch {
      return url.substring(0, 50);
    }
  }

  formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  sendMessage(message) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(response);
        }
      });
    });
  }

  showSuccess(message) {
    this.showNotification(message, 'success');
  }

  showError(message) {
    this.showNotification(message, 'error');
  }

  showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 3000);
  }
}

// Initialize the UI when the popup loads
document.addEventListener('DOMContentLoaded', () => {
  new TabManagerUI();
});

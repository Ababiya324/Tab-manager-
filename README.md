# 🤖 AI Tab Manager v2.0 Enhanced

A powerful AI-powered Chrome extension for intelligent tab management, productivity optimization, and smart browser organization. Features advanced AI categorization, memory mode, focus mode, and intelligent automation.

## ✨ Core Features

### 🎯 Smart Tab Management
- **AI-Powered Categorization**: Automatically categorizes tabs into 9 groups (Development, Social, Shopping, News, Video, Productivity, Research, Finance, Entertainment)
- **Intelligent Auto-Naming**: Generates descriptive group names based on tab content analysis (e.g., "React Research" instead of "Development")
- **Duplicate Detection & Removal**: Finds and eliminates duplicate tabs to free up memory
- **Tab Search**: Real-time search through all open tabs by title or URL
- **Session Management**: Save and restore tab sessions for different workflows

### 🧠 Memory Mode
- **Tab Memory**: Automatically saves summaries of closed tabs
- **Searchable History**: Search through closed tabs by content, title, or URL
- **Quick Restore**: One-click restoration of closed tabs from memory
- **Smart Summaries**: AI-generated summaries of tab content for easy reference
- **100 Tab History**: Keeps track of your last 100 closed tabs

### ⏰ Time-Based Management
- **Auto-Close Inactive Tabs**: Automatically close tabs inactive for X minutes (configurable)
- **Activity Tracking**: Tracks tab usage patterns and last access times
- **Inactive Tab Detection**: Real-time statistics on inactive tabs
- **Configurable Thresholds**: Set custom inactivity periods (15-1440 minutes)

### 🎯 Focus Mode
- **Category-Based Focusing**: Hide all tabs except those in a specific category
- **Distraction-Free Work**: Collapse irrelevant tabs during focused work sessions
- **Easy Toggle**: Enable/disable with one click
- **Visual Indicator**: Shows when focus mode is active
- **Smart Grouping**: Automatically groups hidden tabs for easy access

### ⭐ Priority Ranking
- **Usage-Based Scoring**: Ranks tabs based on frequency and recency of use
- **Smart Suggestions**: Highlights tabs you're likely to need next
- **Priority View**: Quick access to your top 10 most important tabs
- **Automatic Tracking**: Learns your usage patterns over time

### 🔗 Related Tab Suggestions
- **Content Analysis**: Finds tabs related to your current tab
- **Same Domain Detection**: Identifies tabs from the same website
- **Keyword Matching**: Finds tabs with similar content
- **Right-Click to Discover**: Right-click any tab to see related tabs
- **Smart Scoring**: Ranks related tabs by relevance

### 🚫 Distraction Filter
- **Work Hours Configuration**: Set custom work hours and days
- **Automatic Blocking**: Auto-closes distracting tabs during work hours
- **Category-Based**: Filters social media, entertainment, shopping, and video sites
- **Flexible Schedule**: Configure different schedules for different days
- **Smart Detection**: AI identifies potentially distracting content

### 📊 Tab Limits
- **Maximum Tab Enforcement**: Set a hard limit on open tabs
- **Smart Selection**: Automatically closes least-used tabs when limit is reached
- **Configurable Limits**: Set between 10-200 tabs
- **Protection for Important Tabs**: Pinned and active tabs are never closed
- **Memory Before Closing**: Saves tab info before auto-closing

### 📈 Statistics & Analytics
- **Real-Time Dashboards**: Track total tabs, inactive tabs, duplicates, and memory size
- **Category Distribution**: See how tabs are distributed across categories
- **Usage Analytics**: Monitor tab usage patterns
- **Window Management**: Track tabs across multiple windows

## 🎨 Beautiful Modern UI

- **Gradient Design**: Modern purple-blue gradient theme
- **Responsive Interface**: Smooth animations and transitions
- **Settings Panel**: Comprehensive settings with toggle switches
- **Two-View Search**: Switch between open tabs and memory search
- **Visual Feedback**: Toast notifications for all actions
- **Intuitive Controls**: Easy-to-use button grid layout

## 🚀 Installation

### Method 1: Load Unpacked Extension (Development)

1. Clone or download this repository:
   ```bash
   git clone <repository-url>
   cd tab
   ```

2. Open Chrome and navigate to:
   ```
   chrome://extensions/
   ```

3. Enable **Developer mode** (toggle in the top-right corner)

4. Click **Load unpacked**

5. Select the directory containing the extension files

6. The AI Tab Manager extension should now appear in your Chrome toolbar!

### Method 2: Install from Chrome Web Store (Coming Soon)

The extension will be available on the Chrome Web Store once published.

## 📖 Usage Guide

### Opening the Extension

- Click the extension icon in your Chrome toolbar
- Or use the keyboard shortcut: **Ctrl+Shift+T** (Windows/Linux) or **Cmd+Shift+T** (Mac)

### Quick Actions

#### 1. Smart Group (📁)
Groups all tabs by category with intelligent auto-generated names. Instead of generic "Development" or "Social", you'll see names like "React Research" or "LinkedIn Job Search" based on actual tab content.

#### 2. Close Duplicates (🗑️)
Finds and closes all duplicate tabs, keeping only one instance of each URL. Closed tabs are saved to memory for easy recovery.

#### 3. Close Inactive (⏰)
Closes tabs that haven't been accessed for your configured threshold (default: 60 minutes). Protected tabs (pinned, active, playing audio) are never closed.

#### 4. Focus Mode (🎯)
Hides all tabs except those in a chosen category. Perfect for deep work sessions. Choose from:
- `development` - Coding and technical work
- `productivity` - Documents and work tools
- `research` - Reading and research
- `news` - News and articles
- `other` - Everything else

#### 5. Save Session (💾)
Saves your current tab layout with a custom name. Perfect for context switching between projects or saving research sessions.

#### 6. Priority View (⭐)
Shows your top 10 most frequently and recently used tabs. Great for quickly accessing your most important work.

### Advanced Features

#### Memory Search
1. Click the "Memory (Closed)" tab in the search bar
2. Search through your recently closed tabs
3. Click any result to restore the tab
4. All closed tabs include AI-generated summaries

#### Related Tabs
1. Right-click any open tab
2. See a list of related tabs based on domain, category, and content
3. Click to switch to any related tab
4. Helps discover connections between your work

#### Settings Configuration

Access settings by clicking the ⚙️ icon in the header.

**Tab Management:**
- **Tab Limits**: Enforce maximum number of open tabs (10-200)
- **Auto-Close Inactive**: Automatically close old tabs
- **Inactive Threshold**: Set inactivity period (15-1440 minutes)
- **Memory Mode**: Save closed tabs for search (recommended)

**Distraction Filter:**
- **Enable Filter**: Block distractions during work hours
- **Work Hours**: Set start and end times (e.g., 9:00-17:00)
- **Work Days**: Select which days to enforce (Mon-Sun)
- **Auto-Detection**: AI identifies distracting content

**Automation:**
- **Auto-Group**: Automatically group new tabs by category
- **Duplicate Detection**: Warn about duplicate tabs as they're opened

## 🏗️ Architecture

### File Structure

```
tab/
├── manifest.json           # Extension configuration (Manifest V3)
├── background.js          # Service worker with AI logic (770+ lines)
│   ├── TabAnalyzer        # AI categorization and naming
│   ├── TabActivityTracker # Usage tracking and memory
│   └── AITabManager       # Core management logic
├── popup.html            # Extension popup UI (enhanced)
├── popup.css             # Modern styling (700+ lines)
├── popup.js              # UI controller (770+ lines)
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   ├── icon128.png
│   └── icon.svg
└── README.md             # This file
```

### Key Components

#### Background Service Worker (`background.js`)

**TabAnalyzer Class:**
- `categorizeTab()` - AI-based tab categorization
- `generateGroupName()` - Intelligent group naming with keyword analysis
- `generateTabSummary()` - Creates searchable summaries
- `isDistraction()` - Identifies distracting content
- `findRelatedTabs()` - Discovers tab relationships

**TabActivityTracker Class:**
- `trackTabActivation()` - Records tab usage
- `trackTabCreation()` - Logs new tabs
- `getInactiveTabs()` - Identifies stale tabs
- `getPriorityTabs()` - Ranks by usage + recency
- `saveToMemory()` - Stores closed tab data
- `searchMemory()` - Searches tab history

**AITabManager Class:**
- `autoGroupTabs()` - Smart grouping with auto-names
- `closeInactiveTabs()` - Time-based cleanup
- `enableFocusMode()` - Category filtering
- `findRelatedTabs()` - Content analysis
- `checkTabLimits()` - Enforces maximums
- `checkDistractionFilter()` - Work hours filtering
- `startPeriodicCleanup()` - Background automation

#### Popup Interface (`popup.html`, `popup.css`, `popup.js`)

**TabManagerUI Class:**
- Two-view search (open tabs / memory)
- Settings panel with all preferences
- Real-time statistics dashboard
- Interactive tab list with actions
- Toast notifications
- Related tabs panel

## 🔧 Technical Details

### Permissions Required

- `tabs`: Access to tab information and management
- `tabGroups`: Create and manage tab groups
- `storage`: Save sessions, preferences, and memory
- `activeTab`: Access to currently active tab
- `scripting`: Execute scripts for enhanced functionality
- `host_permissions`: Access to all URLs for favicon and content analysis

### AI Algorithms

#### Tab Categorization
Multi-keyword heuristic algorithm analyzing:
- URL patterns and domain names
- Page titles
- Content keywords
- 9 predefined categories with 5-8 keywords each

#### Group Naming
Intelligent naming system that:
- Extracts keywords from tab titles
- Calculates word frequency
- Filters common words
- Generates contextual names
- Falls back to category names

#### Priority Scoring
Usage-based algorithm:
```javascript
score = (activationCount × 10) - (timeSinceLastActive / 60000)
```
Higher score = more frequent + more recent usage

#### Related Tab Detection
Multi-factor scoring:
- Same domain: +5 points
- Same category: +3 points
- Common keywords: +2 points per keyword
- Threshold: ≥3 points for relevance

### Data Storage

All data stored locally using `chrome.storage.local`:
- **Tab Activity**: Usage tracking data
- **Tab Memory**: Last 100 closed tabs with summaries
- **Sessions**: Saved tab sessions
- **Preferences**: User settings
- **Work Hours**: Distraction filter configuration

**Privacy:** No data sent to external servers. All processing happens locally.

## 🎯 Use Cases

### For Developers
- Group coding tabs by project
- Save debugging sessions
- Focus on current task
- Quickly access documentation

### For Researchers
- Organize research by topic
- Save reading sessions
- Search closed tab history
- Find related articles

### For Students
- Separate coursework by class
- Save study sessions
- Focus during study time
- Block social media during class hours

### For Professionals
- Context switch between projects
- Manage client work separately
- Enforce focused work periods
- Track important resources

## 🐛 Troubleshooting

### Extension Not Loading
- Ensure Developer mode is enabled in `chrome://extensions/`
- Check that all files are present
- Look for errors in the extensions page
- Try reloading the extension

### Tabs Not Grouping
- Chrome version must be 88+ for tab groups
- Ensure `tabGroups` permission is granted
- Check background service worker for errors
- Try refreshing the extension

### Settings Not Saving
- Check browser console for errors
- Ensure storage permission is granted
- Try clearing extension data and reconfiguring

### Memory Mode Not Working
- Verify Memory Mode is enabled in settings
- Check that tabs are being closed (not just switched)
- Look in the Memory tab to see closed tabs

## 🔒 Privacy & Security

- ✅ All data processing happens locally on your device
- ✅ No tracking or analytics
- ✅ No external API calls
- ✅ Session data stored only in Chrome's local storage
- ✅ No personal information collected or transmitted
- ✅ Open source and transparent
- ✅ No ads or monetization

## 🤝 Contributing

Contributions are welcome! Areas for contribution:
- Machine learning-based categorization
- Natural language processing for summaries
- Cross-browser support (Firefox, Edge)
- Additional automation features
- Performance optimizations
- UI/UX improvements

### Development Setup

1. Clone the repository
2. Make your changes
3. Test by loading unpacked in Chrome
4. Submit a pull request with description

## 📝 Changelog

### v2.0 Enhanced (Current)
- ✨ Intelligent auto-naming for tab groups
- ✨ Memory mode with searchable tab history
- ✨ Time-based auto-close for inactive tabs
- ✨ Focus mode for distraction-free work
- ✨ Priority ranking based on usage patterns
- ✨ Related tab suggestions
- ✨ Distraction filter for work hours
- ✨ Tab limits with smart enforcement
- ✨ Comprehensive settings panel
- ✨ Enhanced statistics dashboard
- ✨ Two-view search (open + memory)
- ✨ Toast notifications
- 🎨 Completely redesigned UI
- 🔧 Activity tracking system
- 🔧 Periodic cleanup automation

### v1.0 Initial Release
- Basic tab categorization
- Simple grouping by category
- Duplicate detection
- Session save/restore
- Basic statistics
- Search functionality

## 🎯 Future Enhancements

### Planned Features
- [ ] Machine learning-based categorization
- [ ] Cloud sync for sessions across devices
- [ ] Custom category creation
- [ ] Tab memory usage monitoring
- [ ] Keyboard shortcuts for all actions
- [ ] Export/import sessions to JSON
- [ ] Tab preview on hover
- [ ] Bulk tab operations
- [ ] Advanced filtering options
- [ ] Integration with bookmark manager
- [ ] Dark/light theme toggle
- [ ] Customizable UI colors
- [ ] Browser history analysis
- [ ] Productivity reports
- [ ] Tab clustering visualization

### Advanced Ideas
- [ ] Natural language tab search
- [ ] Voice commands for tab management
- [ ] Tab relationship visualization
- [ ] Predictive tab prefetching
- [ ] Collaborative tab sessions
- [ ] Tab sharing with teams
- [ ] Integration with productivity tools
- [ ] AI-powered reading recommendations

## 📧 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing issues for solutions
- Provide detailed reproduction steps
- Include Chrome version and OS

## 🙏 Acknowledgments

- Built with Chrome Extension Manifest V3
- Uses Chrome Tabs API and Tab Groups API
- UI inspired by modern design principles
- Icons created using base64-encoded PNGs
- Gradient designs inspired by modern web aesthetics

## 📜 License

This project is open source and available under the MIT License.

---

**Made with ❤️ for better productivity and tab management**

**Star ⭐ this repo if you find it useful!**

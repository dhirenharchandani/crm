#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=== Inner Game CRM Backup Setup ==="
echo ""

# 1. Install dependencies
echo "Installing dependencies..."
cd "$SCRIPT_DIR"
npm install --production
echo ""

# 2. Run a test backup
echo "Running test backup..."
node backup.js
echo ""

# 3. Create macOS Launch Agent for automatic backups (every 6 hours)
PLIST_NAME="com.innergame.crm-backup"
PLIST_PATH="$HOME/Library/LaunchAgents/${PLIST_NAME}.plist"
NODE_PATH="$(which node)"

cat > "$PLIST_PATH" << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>${PLIST_NAME}</string>
    <key>ProgramArguments</key>
    <array>
        <string>${NODE_PATH}</string>
        <string>${SCRIPT_DIR}/backup.js</string>
    </array>
    <key>StartInterval</key>
    <integer>21600</integer>
    <key>StandardOutPath</key>
    <string>${SCRIPT_DIR}/backup.log</string>
    <key>StandardErrorPath</key>
    <string>${SCRIPT_DIR}/backup.log</string>
    <key>RunAtLoad</key>
    <true/>
</dict>
</plist>
EOF

# Load the agent
launchctl unload "$PLIST_PATH" 2>/dev/null || true
launchctl load "$PLIST_PATH"

echo "Auto-backup scheduled every 6 hours."
echo "Backups saved to: ~/Documents/CRM Backups/"
echo "Logs at: $SCRIPT_DIR/backup.log"
echo ""
echo "Done! To run a manual backup anytime:  cd $SCRIPT_DIR && npm run backup"

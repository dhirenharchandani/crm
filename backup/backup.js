#!/usr/bin/env node

const { initializeApp } = require("firebase/app");
const { getFirestore, doc, getDoc } = require("firebase/firestore");
const fs = require("fs");
const path = require("path");
const os = require("os");

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBXsoElMHLajz0II4aAr924K2h6ugQOVBk",
  authDomain: "inner-game-crm.firebaseapp.com",
  projectId: "inner-game-crm",
  storageBucket: "inner-game-crm.firebasestorage.app",
  messagingSenderId: "328943165826",
  appId: "1:328943165826:web:009fa9d1ac68d49e0f6f9b",
};

const CRM_DOC_ID = "dhiren_crm_main";
const BACKUP_DIR = path.join(os.homedir(), "Documents", "CRM Backups");

async function backup() {
  // Ensure backup directory exists
  fs.mkdirSync(BACKUP_DIR, { recursive: true });

  // Connect to Firestore
  const app = initializeApp(FIREBASE_CONFIG);
  const db = getFirestore(app);

  // Fetch CRM data
  const snapshot = await getDoc(doc(db, "crm_data", CRM_DOC_ID));
  if (!snapshot.exists()) {
    console.error("No CRM data found in Firestore.");
    process.exit(1);
  }

  const raw = snapshot.data();
  const data = raw.payload ? JSON.parse(raw.payload) : raw;

  // Write timestamped backup
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `crm-backup-${ts}.json`;
  const filepath = path.join(BACKUP_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2));

  // Keep only the last 30 backups
  const files = fs
    .readdirSync(BACKUP_DIR)
    .filter((f) => f.startsWith("crm-backup-") && f.endsWith(".json"))
    .sort();
  while (files.length > 30) {
    const old = files.shift();
    fs.unlinkSync(path.join(BACKUP_DIR, old));
  }

  const contactCount = (data.contacts || []).length;
  console.log(
    `Backed up ${contactCount} contacts to ${filepath} (${files.length} backups kept)`
  );
}

backup().catch((err) => {
  console.error("Backup failed:", err.message);
  process.exit(1);
});

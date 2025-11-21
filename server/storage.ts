import { type User, type InsertUser, type Scan, type InsertScan, type Vulnerability, type InsertVulnerability } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createScan(scan: InsertScan): Promise<Scan>;
  getScan(id: string): Promise<Scan | undefined>;
  getAllScans(): Promise<Scan[]>;
  updateScanStatus(id: string, status: string, progress?: number): Promise<void>;
  completeScan(id: string): Promise<void>;
  
  createVulnerability(vulnerability: InsertVulnerability): Promise<Vulnerability>;
  getVulnerabilitiesByScan(scanId: string): Promise<Vulnerability[]>;
  getAllVulnerabilities(): Promise<Vulnerability[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private scans: Map<string, Scan>;
  private vulnerabilities: Map<string, Vulnerability>;

  constructor() {
    this.users = new Map();
    this.scans = new Map();
    this.vulnerabilities = new Map();
    
    // Initialize with some sample data for demonstration
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    // Create sample scan
    const sampleScan = await this.createScan({
      filename: "banking_app_v2.1.apk",
      fileSize: 49512000, // ~47MB
      fileType: "apk",
      scanTypes: ["static", "dynamic"]
    });

    await this.updateScanStatus(sampleScan.id, "completed", 100);
    await this.completeScan(sampleScan.id);

    // Create sample vulnerabilities
    await this.createVulnerability({
      scanId: sampleScan.id,
      title: "SQL Injection Vulnerability",
      description: "Detected potential SQL injection in UserLogin.java at line 47. User input is directly concatenated to SQL query without proper sanitization.",
      severity: "critical",
      cweId: "CWE-89",
      cvssScore: "9.1",
      location: "UserLogin.java:47",
      pocScript: "import requests\n\npayload = \"' OR 1=1--\"\nurl = \"http://app/login\"\ndata = {\"user\": payload}\nr = requests.post(url, data=data)\nprint(\"Bypass achieved:\", r.status_code)",
      pocLanguage: "python"
    });

    await this.createVulnerability({
      scanId: sampleScan.id,
      title: "Insecure Data Storage",
      description: "Sensitive data stored in SharedPreferences without encryption. Authentication tokens found in plain text.",
      severity: "high",
      cweId: "CWE-312",
      cvssScore: "7.5",
      location: "SharedPreferences",
      pocScript: "adb shell\nrun-as com.example.app\ncat shared_prefs/auth.xml\n# Tokens visible in plain text",
      pocLanguage: "bash"
    });

    await this.createVulnerability({
      scanId: sampleScan.id,
      title: "Buffer Overflow",
      description: "Memory corruption vulnerability detected in native code. Improper bounds checking in native_decrypt function.",
      severity: "high",
      cweId: "CWE-120",
      cvssScore: "8.2",
      location: "native_decrypt.c:134",
      pocScript: "#!/bin/bash\n\n# Buffer overflow POC\necho \"Crafting malicious payload...\"\npython3 -c \"print('A' * 1024)\" > overflow_input.txt\n./vulnerable_app < overflow_input.txt",
      pocLanguage: "bash"
    });

    // Create a second scan in progress
    const progressScan = await this.createScan({
      filename: "secure_chat.exe",
      fileSize: 134000000, // ~127MB
      fileType: "exe",
      scanTypes: ["reverse_engineering"]
    });

    await this.updateScanStatus(progressScan.id, "scanning", 65);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createScan(insertScan: InsertScan): Promise<Scan> {
    const id = randomUUID();
    const scan: Scan = {
      ...insertScan,
      id,
      status: "pending",
      progress: 0,
      createdAt: new Date(),
      completedAt: null,
    };
    this.scans.set(id, scan);
    return scan;
  }

  async getScan(id: string): Promise<Scan | undefined> {
    return this.scans.get(id);
  }

  async getAllScans(): Promise<Scan[]> {
    return Array.from(this.scans.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async updateScanStatus(id: string, status: string, progress?: number): Promise<void> {
    const scan = this.scans.get(id);
    if (scan) {
      scan.status = status;
      if (progress !== undefined) {
        scan.progress = progress;
      }
      this.scans.set(id, scan);
    }
  }

  async completeScan(id: string): Promise<void> {
    const scan = this.scans.get(id);
    if (scan) {
      scan.status = "completed";
      scan.progress = 100;
      scan.completedAt = new Date();
      this.scans.set(id, scan);
    }
  }

  async createVulnerability(insertVulnerability: InsertVulnerability): Promise<Vulnerability> {
    const id = randomUUID();
    const vulnerability: Vulnerability = {
      ...insertVulnerability,
      id,
    };
    this.vulnerabilities.set(id, vulnerability);
    return vulnerability;
  }

  async getVulnerabilitiesByScan(scanId: string): Promise<Vulnerability[]> {
    return Array.from(this.vulnerabilities.values()).filter(
      (vuln) => vuln.scanId === scanId
    );
  }

  async getAllVulnerabilities(): Promise<Vulnerability[]> {
    return Array.from(this.vulnerabilities.values());
  }
}

export const storage = new MemStorage();

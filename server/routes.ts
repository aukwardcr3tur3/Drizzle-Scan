import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertScanSchema, insertVulnerabilitySchema } from "@shared/schema";
import multer from "multer";
import { z } from "zod";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit for MVP
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.apk', '.ipa', '.exe', '.zip', '.jar'];
    const fileExt = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
    
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed types: APK, IPA, EXE, ZIP, JAR'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all scans
  app.get("/api/scans", async (req, res) => {
    try {
      const scans = await storage.getAllScans();
      res.json(scans);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch scans" });
    }
  });

  // Get single scan
  app.get("/api/scans/:id", async (req, res) => {
    try {
      const scan = await storage.getScan(req.params.id);
      if (!scan) {
        return res.status(404).json({ message: "Scan not found" });
      }
      res.json(scan);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch scan" });
    }
  });

  // Upload file and create scan
  app.post("/api/scans/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const scanTypes = req.body.scanTypes ? JSON.parse(req.body.scanTypes) : ['static'];
      
      const scanData = {
        filename: req.file.originalname,
        fileSize: req.file.size,
        fileType: req.file.originalname.split('.').pop()?.toLowerCase() || 'unknown',
        scanTypes
      };

      const validatedData = insertScanSchema.parse(scanData);
      const scan = await storage.createScan(validatedData);

      // Simulate scan start
      setTimeout(async () => {
        await storage.updateScanStatus(scan.id, "scanning", 10);
        
        // Simulate scan progress
        const progressSteps = [25, 50, 75, 90, 100];
        for (let i = 0; i < progressSteps.length; i++) {
          setTimeout(async () => {
            if (i === progressSteps.length - 1) {
              await storage.completeScan(scan.id);
              // Generate some vulnerabilities for the scan
              await generateSampleVulnerabilities(scan.id);
            } else {
              await storage.updateScanStatus(scan.id, "scanning", progressSteps[i]);
            }
          }, (i + 1) * 2000);
        }
      }, 1000);

      res.json(scan);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid scan data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create scan" });
    }
  });

  // Get vulnerabilities for a scan
  app.get("/api/scans/:id/vulnerabilities", async (req, res) => {
    try {
      const vulnerabilities = await storage.getVulnerabilitiesByScan(req.params.id);
      res.json(vulnerabilities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch vulnerabilities" });
    }
  });

  // Get dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const scans = await storage.getAllScans();
      const vulnerabilities = await storage.getAllVulnerabilities();
      
      const completedScans = scans.filter(scan => scan.status === 'completed');
      const criticalVulns = vulnerabilities.filter(v => v.severity === 'critical');
      const highVulns = vulnerabilities.filter(v => v.severity === 'high');
      
      const avgScanTime = completedScans.length > 0 
        ? completedScans.reduce((acc, scan) => {
            if (scan.completedAt && scan.createdAt) {
              return acc + (new Date(scan.completedAt).getTime() - new Date(scan.createdAt).getTime());
            }
            return acc;
          }, 0) / completedScans.length / 1000 / 60 // Convert to minutes
        : 0;

      const stats = {
        critical: criticalVulns.length,
        high: highVulns.length,
        completed: completedScans.length,
        avgTime: `${avgScanTime.toFixed(1)}min`
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Export report
  app.get("/api/scans/:id/export", async (req, res) => {
    try {
      const scan = await storage.getScan(req.params.id);
      if (!scan) {
        return res.status(404).json({ message: "Scan not found" });
      }

      const vulnerabilities = await storage.getVulnerabilitiesByScan(req.params.id);
      
      const report = {
        scan,
        vulnerabilities,
        generatedAt: new Date().toISOString(),
        summary: {
          total: vulnerabilities.length,
          critical: vulnerabilities.filter(v => v.severity === 'critical').length,
          high: vulnerabilities.filter(v => v.severity === 'high').length,
          medium: vulnerabilities.filter(v => v.severity === 'medium').length,
          low: vulnerabilities.filter(v => v.severity === 'low').length,
        }
      };

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="drizzle-report-${scan.filename}-${Date.now()}.json"`);
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to export report" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function generateSampleVulnerabilities(scanId: string) {
  const sampleVulns = [
    {
      scanId,
      title: "Hardcoded API Keys",
      description: "Found hardcoded API keys and secrets in the application code. These credentials could be extracted by an attacker.",
      severity: "critical",
      cweId: "CWE-798",
      cvssScore: "9.0",
      location: "config/api.js:23",
      pocScript: "# Extract hardcoded secrets\nstrings app.apk | grep -i 'api\\|key\\|secret\\|password'\n# Found: API_KEY=sk_live_123456789",
      pocLanguage: "bash"
    },
    {
      scanId,
      title: "Weak Cryptographic Algorithm",
      description: "Application uses deprecated MD5 hashing algorithm which is cryptographically broken.",
      severity: "high",
      cweId: "CWE-327",
      cvssScore: "7.4",
      location: "auth/hash.java:15",
      pocScript: "import hashlib\n\n# Demonstrate MD5 collision\noriginal = b'admin'\nmalicious = b'guest'\n\nprint(f'MD5 collision possible: {hashlib.md5(original).hexdigest()}')",
      pocLanguage: "python"
    },
    {
      scanId,
      title: "Insufficient Input Validation",
      description: "User input is not properly validated leading to potential injection attacks.",
      severity: "medium",
      cweId: "CWE-20",
      cvssScore: "6.1",
      location: "controllers/user.js:45",
      pocScript: "#!/bin/bash\n\n# Test input validation bypass\ncurl -X POST -H 'Content-Type: application/json' \\\n  -d '{\"username\": \"<script>alert(1)</script>\"}' \\\n  http://target/api/user",
      pocLanguage: "bash"
    }
  ];

  for (const vuln of sampleVulns) {
    await storage.createVulnerability(vuln);
  }
}

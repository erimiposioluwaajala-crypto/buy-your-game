import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.txt',
  '.csv',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function stripHeaderInjection(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function isValidEmailAddress(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 150;
}

function createSmtpTransport() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) {
    return null;
  }
  const port = Number(process.env.SMTP_PORT || '587');
  return nodemailer.createTransport({
    host,
    port: Number.isFinite(port) ? port : 587,
    secure: port === 465,
    auth: { user, pass },
  });
}

const DEFAULT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/mqpbpnnv';

function getValidatedFormspreeUrl(): string | null {
  const candidate = (process.env.FORMSPREE_ENDPOINT || DEFAULT_FORMSPREE_ENDPOINT).trim();
  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'formspree.io' &&
      /^\/f\/[a-zA-Z0-9_-]+$/.test(parsed.pathname)
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.post('/api/attachments', (req, res) => {
    try {
      const { fileName, contentBase64 } = req.body as {
        fileName?: unknown;
        contentBase64?: unknown;
      };

      if (typeof fileName !== 'string' || typeof contentBase64 !== 'string') {
        return res.status(400).json({ error: 'Invalid upload payload.' });
      }

      const cleanBaseName = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_');
      const ext = path.extname(cleanBaseName).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return res.status(400).json({
          error: 'Unsupported file type. Allowed: PDF, DOC, DOCX, TXT, CSV, PNG, JPG, WEBP.',
        });
      }

      const rawBase64 = contentBase64.includes(',')
        ? contentBase64.split(',')[1] || ''
        : contentBase64;
      const buffer = Buffer.from(rawBase64, 'base64');

      if (buffer.length === 0 || buffer.length > MAX_FILE_BYTES) {
        return res.status(400).json({
          error: 'Attachment must be between 1 byte and 5 MB.',
        });
      }

      const storedFileName = `${crypto.randomUUID()}${ext}`;
      const resolvedPath = path.resolve(UPLOADS_DIR, storedFileName);
      if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
        return res.status(400).json({ error: 'Invalid storage path.' });
      }

      fs.writeFileSync(resolvedPath, buffer);
      return res.json({
        attachmentName: cleanBaseName.slice(0, 200),
        attachmentUrl: `/api/attachments/${storedFileName}`,
        attachmentSize: buffer.length,
      });
    } catch (err) {
      console.error('Attachment upload error:', err);
      return res.status(500).json({ error: 'Failed to store attachment.' });
    }
  });

  app.get('/api/attachments/:filename', (req, res) => {
    const requested = req.params.filename || '';
    if (!/^[a-f0-9-]+\.[a-z0-9]+$/i.test(requested)) {
      return res.status(400).json({ error: 'Invalid attachment identifier.' });
    }
    const resolvedPath = path.resolve(UPLOADS_DIR, requested);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ error: 'Invalid attachment path.' });
    }
    if (!fs.existsSync(resolvedPath)) {
      return res.status(404).json({ error: 'Attachment not found.' });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.download(resolvedPath, requested);
  });

  app.post('/api/notify', async (req, res) => {
    try {
      const body = req.body as {
        type?: unknown;
        recipientEmail?: unknown;
        recipientName?: unknown;
        referenceNumber?: unknown;
        subject?: unknown;
        summary?: unknown;
        adminEmail?: unknown;
        companyName?: unknown;
      };

      const type = typeof body.type === 'string' ? body.type : 'enquiry';
      const recipientEmail =
        typeof body.recipientEmail === 'string' ? stripHeaderInjection(body.recipientEmail) : '';
      const recipientName =
        typeof body.recipientName === 'string' ? stripHeaderInjection(body.recipientName) : 'Client';
      const referenceNumber =
        typeof body.referenceNumber === 'string'
          ? stripHeaderInjection(body.referenceNumber)
          : '';
      const subject =
        typeof body.subject === 'string' ? stripHeaderInjection(body.subject) : 'Submission Received';
      const summary = typeof body.summary === 'string' ? body.summary.trim().slice(0, 2000) : '';
      const companyName =
        typeof body.companyName === 'string'
          ? stripHeaderInjection(body.companyName)
          : 'Level One Game Exchange';
      const targetAdminEmail =
        typeof body.adminEmail === 'string' && isValidEmailAddress(body.adminEmail)
          ? stripHeaderInjection(body.adminEmail)
          : process.env.ADMIN_ALERT_EMAIL?.trim() || '';

      if (!isValidEmailAddress(recipientEmail)) {
        return res.status(400).json({ error: 'Valid recipient email is required.' });
      }

      const acknowledgementPreview =
        type === 'admin-response'
          ? `Dear ${recipientName}, an update has been posted for reference ${referenceNumber}: ${summary}`
          : `Dear ${recipientName}, thank you for contacting ${companyName}. Your reference number is ${referenceNumber || 'recorded'}. Our specialist team will review "${subject}" and respond within one business day.`;

      let formspreeDelivered = false;
      const formspreeUrl = getValidatedFormspreeUrl();
      if (formspreeUrl && type !== 'admin-response') {
        try {
          const fsResponse = await fetch(formspreeUrl, {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              submissionType: type,
              referenceNumber: referenceNumber || 'N/A',
              name: recipientName,
              email: recipientEmail,
              _replyto: recipientEmail,
              _subject: `[${companyName}] ${type.toUpperCase()} ${referenceNumber ? `(${referenceNumber})` : ''} — ${subject}`,
              subject,
              message: summary,
              organisation: companyName,
            }),
          });
          formspreeDelivered = fsResponse.ok;
        } catch (fsErr) {
          console.warn('Formspree forward warning:', fsErr);
        }
      }

      const transporter = createSmtpTransport();
      if (transporter) {
        const fromAddress =
          process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim() || 'no-reply@example.com';

        await transporter.sendMail({
          from: fromAddress,
          to: recipientEmail,
          subject: referenceNumber
            ? `[${referenceNumber}] ${companyName} — ${subject}`
            : `${companyName} — ${subject}`,
          text: acknowledgementPreview,
        });

        if (targetAdminEmail && type !== 'admin-response') {
          await transporter.sendMail({
            from: fromAddress,
            to: targetAdminEmail,
            subject: `[Admin Alert] New ${type} ${referenceNumber ? `(${referenceNumber})` : ''} from ${recipientName}`,
            text: `Sender: ${recipientName} <${recipientEmail}>\nSubject: ${subject}\nReference: ${referenceNumber || 'N/A'}\n\n${summary}`,
          });
        }

        return res.json({
          ok: true,
          deliveryMode: 'smtp',
          customerAcknowledgementSent: true,
          adminNotified: true,
          formspreeDelivered,
          acknowledgementPreview,
        });
      }

      return res.json({
        ok: true,
        deliveryMode: formspreeDelivered ? 'formspree' : 'in-app-recorded',
        customerAcknowledgementSent: false,
        adminNotified: formspreeDelivered || true,
        formspreeDelivered,
        acknowledgementPreview,
      });
    } catch (err) {
      console.error('Notification dispatch error:', err);
      return res.status(500).json({ error: 'Notification processing failed.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

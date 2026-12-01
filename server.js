import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Certificate from './models/Certificate.js';
import Transcript from './models/Transcript.js';
import OntarioTranscript from './models/OntarioTranscript.js';
import { generateCertificatePDF, generateTranscriptPDF, generateOntarioTranscriptPDF } from './pdfGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/admin', express.static(path.join(__dirname, '..', 'admin')));
app.use('/frontend', express.static(path.join(__dirname, '..', 'frontend')));
app.use('/src', express.static(path.join(__dirname, '..', 'src')));

// Redirect root to admin
app.get('/', (req, res) => {
  res.redirect('/admin');
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Certificate Routes
app.post('/api/certificates', async (req, res) => {
  try {
    const certificate = new Certificate(req.body);
    await certificate.save();
    res.status(201).json({ success: true, data: certificate });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/certificates', async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ createdAt: -1 });
    res.json({ success: true, data: certificates });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/certificates/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }
    res.json({ success: true, data: certificate });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/certificates/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findByIdAndDelete(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }
    res.json({ success: true, message: 'Certificate deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Transcript Routes
app.post('/api/transcripts', async (req, res) => {
  try {
    const transcript = new Transcript(req.body);
    await transcript.save();
    res.status(201).json({ success: true, data: transcript });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/transcripts', async (req, res) => {
  try {
    const transcripts = await Transcript.find().sort({ createdAt: -1 });
    res.json({ success: true, data: transcripts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/transcripts/:id', async (req, res) => {
  try {
    const transcript = await Transcript.findById(req.params.id);
    if (!transcript) {
      return res.status(404).json({ success: false, error: 'Transcript not found' });
    }
    res.json({ success: true, data: transcript });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/transcripts/:id', async (req, res) => {
  try {
    const transcript = await Transcript.findByIdAndDelete(req.params.id);
    if (!transcript) {
      return res.status(404).json({ success: false, error: 'Transcript not found' });
    }
    res.json({ success: true, message: 'Transcript deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Ontario Transcript Routes
app.post('/api/ontario-transcripts', async (req, res) => {
  try {
    const ontarioTranscript = new OntarioTranscript(req.body);
    await ontarioTranscript.save();
    res.status(201).json({ success: true, data: ontarioTranscript });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/ontario-transcripts', async (req, res) => {
  try {
    const ontarioTranscripts = await OntarioTranscript.find().sort({ createdAt: -1 });
    res.json({ success: true, data: ontarioTranscripts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/ontario-transcripts/:id', async (req, res) => {
  try {
    const ontarioTranscript = await OntarioTranscript.findById(req.params.id);
    if (!ontarioTranscript) {
      return res.status(404).json({ success: false, error: 'Ontario Transcript not found' });
    }
    res.json({ success: true, data: ontarioTranscript });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/ontario-transcripts/:id', async (req, res) => {
  try {
    const ontarioTranscript = await OntarioTranscript.findByIdAndDelete(req.params.id);
    if (!ontarioTranscript) {
      return res.status(404).json({ success: false, error: 'Ontario Transcript not found' });
    }
    res.json({ success: true, message: 'Ontario Transcript deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PDF Generation Routes
app.get('/api/certificates/:id/pdf', async (req, res) => {
  console.log('\n========================================');
  console.log('🔵 PDF ENDPOINT HIT - Certificate ID:', req.params.id);
  console.log('Request URL:', req.url);
  console.log('Request Method:', req.method);
  console.log('========================================');
  
  try {
    console.log('Step 1: Finding certificate in database...');
    const certificate = await Certificate.findById(req.params.id);
    
    if (!certificate) {
      console.log('❌ Certificate not found in database');
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }
    
    console.log('✓ Certificate found:', JSON.stringify(certificate, null, 2));
    console.log('\nStep 2: Calling generateCertificatePDF...');

    const pdf = await generateCertificatePDF(certificate);
    
    console.log('✓ PDF generated successfully, size:', pdf.length, 'bytes');
    console.log('Step 3: Sending PDF to client...');
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=certificate-${certificate.name.replace(/\s+/g, '-')}.pdf`);
    res.send(pdf);
    
    console.log('✓ PDF sent successfully');
    console.log('========================================\n');
  } catch (error) {
    console.error('❌ PDF Generation Error:', error);
    console.error('Error stack:', error.stack);
    console.log('========================================\n');
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/transcripts/:id/pdf', async (req, res) => {
  try {
    const transcript = await Transcript.findById(req.params.id);
    if (!transcript) {
      return res.status(404).json({ success: false, error: 'Transcript not found' });
    }

    const pdf = await generateTranscriptPDF(transcript);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=transcript-${transcript.surname}-${transcript.givenName}.pdf`);
    res.send(pdf);
  } catch (error) {
    console.error('PDF Generation Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/ontario-transcripts/:id/pdf', async (req, res) => {
  try {
    const ontarioTranscript = await OntarioTranscript.findById(req.params.id);
    if (!ontarioTranscript) {
      return res.status(404).json({ success: false, error: 'Ontario Transcript not found' });
    }

    const pdf = await generateOntarioTranscriptPDF(ontarioTranscript);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=ontario-transcript-${ontarioTranscript.surname}-${ontarioTranscript.givenName}.pdf`);
    res.send(pdf);
  } catch (error) {
    console.error('Ontario Transcript PDF Generation Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Admin Panel: http://localhost:${PORT}/admin/`);
  console.log(`Frontend Form: http://localhost:${PORT}/frontend/`);
});

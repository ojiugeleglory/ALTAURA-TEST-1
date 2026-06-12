const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');
const savedDir = path.join(__dirname, 'saved_forms');

if (!fs.existsSync(savedDir)) {
  fs.mkdirSync(savedDir, { recursive: true });
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(publicDir));

app.post('/api/submit', (req, res) => {
  try {
    const submission = {
      ...req.body,
      submittedAt: new Date().toISOString(),
    };

    const fileName = `submission-${Date.now()}.json`;
    const filePath = path.join(savedDir, fileName);

    fs.writeFileSync(filePath, JSON.stringify(submission, null, 2), 'utf8');

    res.json({
      ok: true,
      message: 'Form saved successfully.',
      fileName,
      savedTo: path.relative(__dirname, filePath),
    });
  } catch (error) {
    console.error('Failed to save submission:', error);
    res.status(500).json({ ok: false, message: 'Unable to save the form right now.' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'Server is running.' });
});

app.listen(PORT, () => {
  console.log(`Form site is running at http://localhost:${PORT}`);
  console.log(`Saved submissions will appear in: ${savedDir}`);
});

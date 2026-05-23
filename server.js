const express = require('express');
const multer = require('multer');
const path = require('path');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024,
    files: 50,
  },
});

app.use(express.static(path.join(__dirname, 'public')));

app.post('/merge', upload.array('files', 50), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).send('No files uploaded.');
    }

    const outputPdf = await PDFDocument.create();

    for (const file of req.files) {
      const originalName = file.originalname.toLowerCase();
      const isPdf = file.mimetype === 'application/pdf' || originalName.endsWith('.pdf');
      const isImage = file.mimetype.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(originalName);

      if (isPdf) {
        const sourcePdf = await PDFDocument.load(file.buffer, { ignoreEncryption: true });
        const copiedPages = await outputPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
        copiedPages.forEach((page) => outputPdf.addPage(page));
        continue;
      }

      if (isImage) {
        const imageBuffer = await shrinkImage(file.buffer);
        const metadata = await sharp(imageBuffer).metadata();
        const image = metadata.format === 'png'
          ? await outputPdf.embedPng(imageBuffer)
          : await outputPdf.embedJpg(imageBuffer);

        const page = outputPdf.addPage([image.width, image.height]);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        });

        continue;
      }

      console.warn('Skipping unsupported file type:', file.originalname);
    }

    const mergedPdfBytes = await outputPdf.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="merged.pdf"');
    res.send(Buffer.from(mergedPdfBytes));
  } catch (error) {
    console.error(error);
    res.status(500).send('Unable to merge files.');
  }
});

async function shrinkImage(buffer) {
  const metadata = await sharp(buffer).metadata();
  const maxDimension = 3000;
  const maxOutputBytes = 2.5 * 1024 * 1024;

  let transformer = sharp(buffer);

  if (metadata.width > maxDimension || metadata.height > maxDimension) {
    const scale = Math.min(maxDimension / metadata.width, maxDimension / metadata.height);
    transformer = transformer.resize(Math.round(metadata.width * scale), Math.round(metadata.height * scale), {
      fit: 'inside',
    });
  }

  if (metadata.format === 'jpeg' || metadata.format === 'jpg') {
    let quality = 90;
    let result = await transformer.jpeg({ quality, chromaSubsampling: '4:4:4' }).toBuffer();

    while (result.length > maxOutputBytes && quality > 40) {
      quality -= 10;
      result = await sharp(result).jpeg({ quality, chromaSubsampling: '4:4:4' }).toBuffer();
    }

    return result;
  }

  if (metadata.format === 'png') {
    let result = await transformer.png({ compressionLevel: 8 }).toBuffer();

    if (result.length > maxOutputBytes) {
      result = await sharp(result).jpeg({ quality: 90, chromaSubsampling: '4:4:4' }).toBuffer();
    }

    return result;
  }

  return transformer.toBuffer();
}

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});

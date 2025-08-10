require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const pdfParse = require('pdf-parse');
const Minio = require('minio');

const app = express();
const PORT = process.env.PORT || 3000;

// MinIO client configuration
const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT) || 9000,
  useSSL: process.env.MINIO_USE_SSL === 'true' || false,
  accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin'
});

const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || 'pdf-bucket';

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'PDF Processor service is running' });
});

// PDF processor route
app.get('/pdf-processor/:key', async (req, res) => {
  try {
    const { key } = req.params;
    
    if (!key) {
      return res.status(400).json({ 
        error: 'PDF key is required',
        message: 'Please provide a PDF key in the URL path'
      });
    }

    console.log(`Processing PDF with key: ${key}`);

    // Check if object exists in MinIO
    try {
      await minioClient.statObject(BUCKET_NAME, key);
    } catch (error) {
      if (error.code === 'NotFound') {
        return res.status(404).json({
          error: 'PDF not found',
          message: `PDF with key '${key}' does not exist in MinIO bucket '${BUCKET_NAME}'`
        });
      }
      throw error;
    }

    // Get PDF from MinIO
    const pdfStream = await minioClient.getObject(BUCKET_NAME, key);
    
    // Convert stream to buffer
    const chunks = [];
    for await (const chunk of pdfStream) {
      chunks.push(chunk);
    }
    const pdfBuffer = Buffer.concat(chunks);

    // Extract text from PDF
    const pdfData = await pdfParse(pdfBuffer);
    console.log(`Extracted text from PDF: ${pdfData.text.substring(0, 100)}...`); // Log first 100 characters
    res.json({
      success: true,
      key: key,
      text: pdfData.text,
      metadata: {
        pages: pdfData.numpages,
        info: pdfData.info
      }
    });

  } catch (error) {
    console.error('Error processing PDF:', error);
    
    if (error.code === 'NoSuchBucket') {
      return res.status(500).json({
        error: 'Configuration error',
        message: `MinIO bucket '${BUCKET_NAME}' does not exist`
      });
    }

    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to process PDF',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: 'Something went wrong'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: 'The requested endpoint does not exist'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`PDF Processor server is running on port ${PORT}`);
  console.log(`MinIO configuration:`);
  console.log(`  - Endpoint: ${process.env.MINIO_ENDPOINT || 'localhost'}:${process.env.MINIO_PORT || 9000}`);
  console.log(`  - Bucket: ${BUCKET_NAME}`);
  console.log(`  - Use SSL: ${process.env.MINIO_USE_SSL === 'true' || false}`);
});

module.exports = app;

# PDF Processor API

A Node.js Express application that processes PDF files stored in MinIO and extracts text content.

## Features

- Retrieve PDFs from MinIO object storage using a key
- Extract text content from PDF files
- RESTful API endpoints
- Error handling and validation
- Health check endpoint
- CORS support
- Security middleware (Helmet)
- Request logging (Morgan)

## Prerequisites

- Node.js (v14 or higher)
- MinIO server running
- PDF files uploaded to MinIO bucket

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd pdf-processor
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your MinIO configuration
```

**Note**: The application now uses dotenv to automatically load environment variables from the `.env` file.

## Configuration

The application uses the following environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `MINIO_ENDPOINT` | localhost | MinIO server endpoint |
| `MINIO_PORT` | 9000 | MinIO server port |
| `MINIO_USE_SSL` | false | Use SSL for MinIO connection |
| `MINIO_ACCESS_KEY` | minioadmin | MinIO access key |
| `MINIO_SECRET_KEY` | minioadmin | MinIO secret key |
| `MINIO_BUCKET_NAME` | pdf-bucket | MinIO bucket name |
| `NODE_ENV` | development | Node environment |

## Usage

### Start the server

Development mode (with auto-restart):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

### API Endpoints

#### Health Check
```
GET /health
```

Response:
```json
{
  "status": "OK",
  "message": "PDF Processor service is running"
}
```

#### Process PDF
```
GET /pdf-processor/:key
```

Parameters:
- `key` (string): The key/filename of the PDF in MinIO

Response (Success):
```json
{
  "success": true,
  "key": "document.pdf",
  "text": "Extracted text content from the PDF...",
  "metadata": {
    "pages": 5,
    "info": {
      "Title": "Document Title",
      "Author": "Author Name",
      "CreationDate": "2023-01-01"
    }
  }
}
```

Response (Error):
```json
{
  "error": "PDF not found",
  "message": "PDF with key 'document.pdf' does not exist in MinIO bucket 'pdf-bucket'"
}
```

### Example Usage

```bash
# Process a PDF file with key "example.pdf"
curl http://localhost:3000/pdf-processor/example.pdf

# Check service health
curl http://localhost:3000/health
```

## Error Handling

The API handles various error scenarios:

- **400 Bad Request**: Missing PDF key
- **404 Not Found**: PDF file not found in MinIO
- **500 Internal Server Error**: MinIO connection issues, PDF parsing errors, etc.

## Development

### Project Structure

```
pdf-processor/
├── server.js          # Main application file
├── package.json       # Dependencies and scripts
├── .env.example       # Environment variables template
├── .gitignore         # Git ignore rules
└── README.md          # This file
```

### Adding Features

To extend the application:

1. Add new routes in `server.js`
2. Install additional dependencies via `npm install`
3. Update environment configuration as needed

## Dependencies

- **express**: Web framework
- **minio**: MinIO client for object storage
- **pdf-parse**: PDF text extraction
- **cors**: Cross-origin resource sharing
- **helmet**: Security middleware
- **morgan**: HTTP request logging
- **dotenv**: Load environment variables from .env file

## License

ISC

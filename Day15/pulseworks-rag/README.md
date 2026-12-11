# PulseWorks RAG

A small Express API that uploads TXT files, embeds their chunks with Gemini, stores them in Pinecone, and answers questions using the retrieved text.

## Setup

1. Create a Pinecone dense index named `pulseworks-docs` with 1536 dimensions and cosine metric.
2. Copy `.env.example` to `.env` and add your Pinecone and Gemini API keys.
3. Run `npm install` and `npm start`.

The server starts at `http://localhost:5000`.

## API

Upload a TXT file as multipart form-data using the field `document`:

`POST /api/documents/upload`

Ask a question with JSON:

`POST /api/documents/ask`

```json
{ "question": "What is Artificial Intelligence?" }
```

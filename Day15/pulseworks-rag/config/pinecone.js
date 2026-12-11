import { Pinecone } from "@pinecone-database/pinecone";

let pinecone;

export function getPinecone() {
  if (!process.env.PINECONE_API_KEY) throw new Error("Add PINECONE_API_KEY to your .env file");
  pinecone ??= new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  return pinecone;
}

export const config = {
  port: process.env.PORT || 4000,
  adapterMode: process.env.DATA_ADAPTER_MODE || 'mock',
  externalRagApiUrl: process.env.EXTERNAL_RAG_API_URL || 'http://localhost:8000/api/v1',
  qdrantUrl: process.env.QDRANT_URL || 'http://localhost:6333',
  postgresUrl: process.env.POSTGRES_URL || '',
};

// MongoDB connection wrapper.

const { MongoClient } = require('mongodb');

async function connectDb(config) {
  const client = new MongoClient(config.mongoUri);
  try {
    await client.connect();
    const db = client.db('apr_scraper');
    return { client, collection: db.collection('companies') };
  } catch (e) {
    try { await client.close(); } catch {}
    return { client: null, collection: null, error: e.message };
  }
}

module.exports = { connectDb };

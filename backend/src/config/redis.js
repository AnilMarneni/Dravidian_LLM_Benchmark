const { URL } = require('url');

let connection = {
  host: '127.0.0.1',
  port: 6379
};

if (process.env.REDIS_URL) {
  try {
    const parsed = new URL(process.env.REDIS_URL);
    connection = {
      host: parsed.hostname,
      port: parseInt(parsed.port || '6379', 10),
      username: parsed.username || undefined,
      password: parsed.password || undefined
    };
  } catch (e) {
    console.error('Failed parsing REDIS_URL, defaulting to local Redis server:', e.message);
  }
}

module.exports = connection;

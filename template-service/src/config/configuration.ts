export default () => ({
  port: parseInt(process.env.PORT || '4000', 10),
  database: {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    username: process.env.POSTGRES_USER || 'dev',
    password: process.env.POSTGRES_PASSWORD || 'devpassword',
    database: process.env.POSTGRES_DB || 'notifications',
  },
  rabbitmq_url: process.env.RABBITMQ_URL || '',
});

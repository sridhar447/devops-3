const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

const { app } = createApp();

app.listen(PORT, HOST, () => {
  console.log(`Apex Moto Sports Bike Showroom running at http://${HOST}:${PORT}`);
});

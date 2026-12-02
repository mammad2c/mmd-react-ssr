/* eslint-disable no-console */
import type { Server } from 'node:http';
import cors from 'cors';
import express from 'express';

/** express app shared by the development and production servers */
export function createApp() {
  const app = express();

  app.use(cors());
  app.disable('x-powered-by');

  return app;
}

export function listen(server: Server) {
  const port = Number(process.env.PORT) || 3000;

  server
    .listen(port, () => {
      console.log(`Your app ready at http://localhost:${port} \n`);
    })
    .on('error', (error) => {
      console.log(error);
    });
}

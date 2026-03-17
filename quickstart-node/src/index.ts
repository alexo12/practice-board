import express, { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
import authRouter from '@routes/auth.route';
import errorHandler from '@middlewares/error.middleware';
import cookieParser from 'cookie-parser';
import mondayRouter from '@routes/monday.route';
import mondayQueueRouter from '@routes/monday-queue';
import mailRouter from '@routes/mail.route';
import fragranceRouter from '@routes/fragrance.route';
import { HttpStatusCode } from 'axios';
import cors from 'cors';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3000;

app.use(cookieParser());

const corsOptions = {
  origin: /\.monday\.app$/,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
};
app.use(cors(corsOptions));

// Routes
app.use('/auth', authRouter);
app.use('/monday', mondayRouter);
app.use('/', mondayQueueRouter);
app.use('/mail', mailRouter);
app.use('/fragrances', fragranceRouter);
app.use('/', (req: Request, res: Response) => {
  res.status(HttpStatusCode.Ok).send('Hello world!');
});

// This middleware should always be the last middleware
app.use(errorHandler);

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});

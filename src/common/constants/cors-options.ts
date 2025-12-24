export const corsOptions = {
  origin: '*',

  credentials: true,

  allowHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'X-Access-Token', 'Authorization'],

  exposedHeaders: ['Content-Range', 'X-Content-Range', 'Set-Cookie', 'Authorization'],

  preflightContinue: false,
  optionsSuccessStatus: 204,
};

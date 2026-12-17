# D Deepzz Website

## Local development

1. Install dependencies:
   `npm install`
2. Start the frontend:
   `npm run dev`
3. In another terminal, configure `server/.env` and start:
   `npm run server`

## Production

Set `NODE_ENV=production`, configure SMTP environment variables, and run:

`npm start`

The Express server builds the Vite application and serves `dist` plus `/api/contact`.

Required production variables:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `TO_EMAIL`
- `CLIENT_ORIGIN`

Optional:

- `SMTP_SECURE=true`
- `PORT`

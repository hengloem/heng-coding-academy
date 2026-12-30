import 'dotenv/config';
import { createApp } from './app.js';

const port = Number(process.env.PORT) || 3000;
const app = createApp();

app.listen(port, () => {
  console.log(`Heng Coding Academy API listening on http://localhost:${port}`);
});

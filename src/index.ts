import { createServer } from './server/http';

const app = createServer();
const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`Cache listening on :${port}`));

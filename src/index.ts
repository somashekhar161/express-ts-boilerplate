import app from "./app";
import { env } from "./env";

app.listen(env.PORT, () => {
  console.log(`Server running at http://localhost:${env.PORT}`);
  console.log(`API docs at    http://localhost:${env.PORT}/docs`);
});

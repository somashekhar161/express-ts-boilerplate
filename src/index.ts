import express, { Express, Request, Response, NextFunction } from "express";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { responseEnvelope } from "./common/middleware/response-envelope";
import { requestLogger } from "./common/middleware/request-logger";
import { errorHandler } from "./common/middleware/error-handler";
import { NotFoundError } from "./common/errors/AppError";
import authRouter from "./modules/auth/auth.route";
import usersRouter from "./modules/users/users.route";
import postsRouter from "./modules/posts/posts.route";
import { env } from "./env";

const app: Express = express();
const port = env.PORT;

app.use(express.json());
app.use(requestLogger);
app.use(responseEnvelope);

// Swagger
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "Express TS Boilerplate", version: "1.0.0" },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./src/modules/**/*.route.ts"],
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (_req: Request, res: Response) => {
  res.json({
    message: "Express TS Boilerplate API",
    docs: `http://localhost:${port}/docs`,
  });
});

app.use("/auth", authRouter);
app.use("/users", usersRouter);
app.use("/posts", postsRouter);

// TODO: add cors + helmet before deploying
app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundError("Route not found"));
});

// Must be last
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
  console.log(`API docs at    http://localhost:${port}/docs`);
});

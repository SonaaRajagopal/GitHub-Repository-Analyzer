import cors from "cors";

export const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
  optionsSuccessStatus: 200,
};

export const corsMiddleware = cors(corsOptions);

export const loggerMiddleware = (req: any, res: any, next: any) => {
  const start = Date.now();

  console.log(
    `🚀 ${req.method} ${req.path} - Started at ${new Date().toISOString()}`
  );

  res.on("finish", () => {
    const duration = Date.now() - start;
    const status = res.statusCode >= 400 ? "❌" : "✅";
    console.log(
      `${status} ${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`
    );
  });

  next();
};

import app from "./app";
import dotenv from "dotenv";
import { connectDB } from "./config/dbConfig";

dotenv.config();

const startServer = async (): Promise<void> => {
  await connectDB();

  const port = Number(process.env.PORT ?? 5008);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port between 1 and 65535");
  }

  app.listen(port, () => {
    console.log(`Payment service listening on port ${port}`);
  });
};

void startServer().catch((error: unknown) => {
  console.error("Payment service failed to start:", error);
  process.exit(1);
});

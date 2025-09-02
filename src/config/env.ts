import dotenv from "dotenv";
import path from "path";

// Load .env as early as possible
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

interface EnvConfig {
	PORT_NUMBER: number;
	NODE_ENV: "dev" | "prod";
}

const env: EnvConfig = {
	PORT_NUMBER: Number(process.env.PORT_NUMBER) || 3000,
	NODE_ENV: (process.env.NODE_ENV as "dev" | "prod") || "dev",
};

export default env;

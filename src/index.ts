import "reflect-metadata";
import app from "./app";
import env from "./config/env";

app.listen(env.PORT_NUMBER, () => {
	console.log(
		`Server running on http://localhost:${env.PORT_NUMBER} in ${env.NODE_ENV} mode`,
	);
});

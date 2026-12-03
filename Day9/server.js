import "dotenv/config";
import app from "./server/app.js";

const port = Number(process.env.PORT || 5000);

app.listen(port, () => {
  console.log(`Gemini chat API listening on http://localhost:${port}`);
});

import "dotenv/config";
import ai from "./Gemini.js";

const text =
    process.argv.slice(2).join(" ") ||
    "The team finished its report and sent it to the client.";

const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `Summarize this text in 2 sentences:\n\n${text}`
});

console.log(response.text);

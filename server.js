// server.js (CommonJS)
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

// Allow your frontend origin(s) (VSCode Live Server commonly uses one of these)
app.use(
  cors({
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
  })
);

app.use(express.json());

app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = (req.body?.message || "").trim();
    if (!userMessage) {
      return res.status(400).json({ error: "Missing 'message' in request body." });
    }

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: userMessage }],
        max_completion_tokens: 150,
      }),
    });

    const data = await r.json();

    // Helpful terminal debugging
    console.log("OpenAI status:", r.status);

    // If OpenAI returns an error, forward it to the browser
    if (!r.ok) {
      const msg = data?.error?.message || data?.message || JSON.stringify(data);
      console.error("OpenAI error:", msg);
      return res.status(r.status).json({ error: msg });
    }

    const text = data?.choices?.[0]?.message?.content;

    if (!text) {
      console.log("OpenAI raw response:\n", JSON.stringify(data, null, 2));
      return res.json({ text: "(empty response from model)" });
    }

    res.json({ text });
  } catch (err) {
    console.error("Server exception:", err);
    res.status(500).json({ error: String(err) });
  }
});

app.listen(3000, () => {
  console.log("Proxy running on http://localhost:3000");
});

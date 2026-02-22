import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import { v4 as uuidv4 } from "uuid";
import path from "path";

const db = new Database("polls.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS polls (
    id TEXT PRIMARY KEY,
    question TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS options (
    id TEXT PRIMARY KEY,
    poll_id TEXT NOT NULL,
    text TEXT NOT NULL,
    votes INTEGER DEFAULT 0,
    FOREIGN KEY (poll_id) REFERENCES polls (id) ON DELETE CASCADE
  );
`);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  app.use(express.json());

  // API Routes
  app.get("/api/polls", (req, res) => {
    const polls = db.prepare("SELECT * FROM polls ORDER BY created_at DESC").all() as any[];
    const result = polls.map((poll) => {
      const options = db.prepare("SELECT * FROM options WHERE poll_id = ?").all(poll.id);
      return {
        id: poll.id,
        question: poll.question,
        createdAt: poll.created_at,
        options: options,
      };
    });
    res.json(result);
  });

  app.post("/api/polls", (req, res) => {
    const { question, options } = req.body;
    if (!question || !options || options.length < 2) {
      return res.status(400).json({ error: "Invalid poll data" });
    }

    const pollId = uuidv4();
    const insertPoll = db.prepare("INSERT INTO polls (id, question) VALUES (?, ?)");
    const insertOption = db.prepare("INSERT INTO options (id, poll_id, text) VALUES (?, ?, ?)");

    const transaction = db.transaction(() => {
      insertPoll.run(pollId, question);
      for (const optionText of options) {
        insertOption.run(uuidv4(), pollId, optionText);
      }
    });

    transaction();

    const newPoll = {
      id: pollId,
      question,
      createdAt: new Date().toISOString(),
      options: db.prepare("SELECT * FROM options WHERE poll_id = ?").all(pollId),
    };

    io.emit("poll_created", newPoll);
    res.status(201).json(newPoll);
  });

  app.post("/api/polls/:pollId/vote", (req, res) => {
    const { pollId } = req.params;
    const { optionId } = req.body;

    const updateVote = db.prepare("UPDATE options SET votes = votes + 1 WHERE id = ? AND poll_id = ?");
    const info = updateVote.run(optionId, pollId);

    if (info.changes === 0) {
      return res.status(404).json({ error: "Option or Poll not found" });
    }

    const updatedOption = db.prepare("SELECT * FROM options WHERE id = ?").get(optionId) as any;
    
    io.emit("vote_cast", {
      pollId,
      optionId,
      votes: updatedOption.votes,
    });

    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  const PORT = 3000;
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

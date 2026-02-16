import express from "express";
import mysql from "mysql2";
import bcrypt from "bcrypt";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Dhanuja",
  database: "splitexpense"
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err);
  } else {
    console.log("Connected to MySQL Database ");
  }
});

app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
      async (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        if (result.length > 0) {
          return res.status(400).json({
            message: "Email already registered"
          });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
          "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
          [name, email, hashedPassword],
          (err, result) => {
            if (err)
              return res.status(500).json({ error: err.message });

            res.status(201).json({
              message: "User registered successfully"
            });
          }
        );
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and Password required"
    });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      if (result.length === 0) {
        return res.status(400).json({
          message: "User not found"
        });
      }

      const user = result[0];

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(400).json({
          message: "Invalid password"
        });
      }

      res.json({
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      });
    }
  );
});


app.get("/api/users", (req, res) => {
  db.query("SELECT id, name, email FROM users", (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.post("/api/expenses", (req, res) => {
  const { groupName, totalAmount, createdBy, participants } = req.body;

  console.log("Received participants:", participants);

  if (!participants || participants.length === 0) {
    return res.status(400).json({ message: "No participants provided" });
  }

  db.query(
    `INSERT INTO expenses (group_name, total_amount, created_by)
     VALUES (?, ?, ?)`,
    [groupName, totalAmount, createdBy],
    (err, expenseResult) => {
      if (err) {
        console.error("Expense Insert Error:", err);
        return res.status(500).json({ message: "Error saving expense" });
      }

      const expenseId = expenseResult.insertId;
      console.log("Expense ID:", expenseId);

      let completed = 0;

      participants.forEach((p) => {
        db.query(
          `INSERT INTO expense_participants
           (expense_id, user_id, paid_amount, share_amount, net_amount)
           VALUES (?, ?, ?, ?, ?)`,
          [
            expenseId,
            Number(p.id),
            Number(p.paid) || 0,
            Number(p.share) || 0,
            Number(p.net) || 0
          ],
          (err) => {
            if (err) {
              console.error("Participant Insert Error:", err);
              return res.status(500).json({ message: "Error saving participants" });
            }

            completed++;

            if (completed === participants.length) {
              res.status(201).json({
                message: "Expense saved successfully"
              });
            }
          }
        );
      });
    }
  );
});



app.listen(5000, () => {
  console.log("Server running on http://localhost:5000 🚀");
});

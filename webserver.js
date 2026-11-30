const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send(`
    <h1>Student Record Management System</h1>
    <p>Welcome to Student Management!</p>
  `);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
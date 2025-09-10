const express = require("express");
const promClient = require("prom-client");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public"))); // serve UI

// In-memory task DB
let tasks = [];
let idCounter = 1;

// Prometheus metrics
const collectDefaultMetrics = promClient.collectDefaultMetrics;
collectDefaultMetrics();

const taskOpsCounter = new promClient.Counter({
  name: "app_task_operations_total",
  help: "Total task operations",
  labelNames: ["operation", "status"],
});

const taskGauge = new promClient.Gauge({
  name: "app_tasks_total",
  help: "Current number of tasks",
});

// CRUD APIs
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

app.post("/tasks", (req, res) => {
  try {
    const task = { id: idCounter++, title: req.body.title };
    tasks.push(task);
    taskOpsCounter.inc({ operation: "create", status: "success" });
    taskGauge.set(tasks.length);
    res.json(task);
  } catch {
    taskOpsCounter.inc({ operation: "create", status: "error" });
    res.status(500).send("Error creating task");
  }
});

app.put("/tasks/:id", (req, res) => {
  try {
    const task = tasks.find((t) => t.id == req.params.id);
    if (!task) return res.status(404).send("Task not f

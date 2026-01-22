import http from "node:http";
const data = {
  tasks: [
    { id: 1, title: "Nau Com", isCompleted: false },
    { id: 2, title: "Quet Nha", isCompleted: false },
  ],
};
const envOrigin = process.env.CLIENT_URL ? [process.env.CLIENT_URL] : [];
const defaultOrigins = ["http://localhost:5173", "https://longbtf8.github.io"];
const allowOrigin = [...envOrigin, ...defaultOrigins];
const server = http.createServer((req, res) => {
  const rqOrigin = req.headers.origin;
  const validOrigin = allowOrigin.find((_origin) => _origin === rqOrigin);
  const Head = {
    "Content-Type": "application/json",
  };
  if (validOrigin) {
    Head["access-control-allow-origin"] = validOrigin;
  }
  if (req.method === "GET" && req.url === "/api/tasks") {
    res.writeHead(200, Head);
    res.end(JSON.stringify(data.tasks));
    return;
  }
  if (req.method === "GET" && req.url.startsWith("/api/tasks")) {
    const id = +req.url.split("/").pop();
    const task = data.tasks.find((task) => task.id === id);
    if (task) {
      res.writeHead(200, Head);
      res.end(JSON.stringify(task));
    } else {
      res.writeHead(404, Head);
      res.end(JSON.stringify({ message: "Task not found" }));
    }
    return;
  }
  if (req.method === "POST" && req.url === "/api/tasks") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      const ids = data.tasks.map((task) => task.id);
      let id = Math.max(...ids) + 1;
      if (ids.length === 0) {
        id = 1;
      }
      const payload = JSON.parse(body);
      const newTask = {
        id: id,
        title: payload.title,
        isCompleted: false,
      };
      data.tasks.push(newTask);
      res.writeHead(201, Head);
      res.end(JSON.stringify(newTask));
    });
    return;
  }
  if (req.method === "PUT" && req.url.startsWith("/api/tasks")) {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      const id = +req.url.split("/").pop();

      const task = data.tasks.find((task) => task.id === id);
      if (task) {
        const payload = JSON.parse(body);
        task.title = payload.title;
        task.isCompleted = payload.isCompleted;
        res.writeHead(201, Head);
        res.end(JSON.stringify(task));
      } else {
        res.writeHead(404, Head);
        res.end(JSON.stringify({ message: "Task not found" }));
      }
    });

    return;
  }
  if (req.method === "DELETE" && req.url.startsWith("/api/tasks")) {
    const id = +req.url.split("/").pop();

    const idx = data.tasks.findIndex((task) => task.id === id);
    if (idx != -1) {
      data.tasks.splice(idx, 1);
      res.writeHead(200, Head);
      res.end(JSON.stringify({ message: "Deleted successfully" }));
    } else {
      res.writeHead(404, Head);
      res.end(JSON.stringify({ message: "Task not found" }));
    }
    return;
  }
  if (req.method === "OPTIONS") {
    Head["access-control-allow-methods"] = "PUT,PATCH,DELETE";
    Head["access-control-max-age"] = 3600;
    res.writeHead(200, Head);
    res.end();
    return;
  }

  // bypass-cors
  if (req.url.startsWith("/bypass-cors")) {
    const query = new URLSearchParams(req.url.split("?").pop());
    const origin = query.get("url");
    fetch(origin, {
      method: req.method,
    })
      .then((res) => {
        Head["Content-Type"] = res.headers.get("Content-Type");
        return res.text();
      })
      .then((result) => {
        res.writeHead(200, Head);
        res.end(result);
      });
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not Found");
});
const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log("Server start");
});

const readline = require("readline");
const Table = require("./table");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "mini-sql> ",
});

const users = new Table("users", ["id", "name", "age"]);

console.log("Mini SQL Console with Binary Storage + B-Tree");
rl.prompt();

rl.on("line", (line) => {
  line = line.trim();

  // INSERT INTO users VALUES(1,'Alice',25)
  if (line.toUpperCase().startsWith("INSERT")) {
    try {
      const regex = /INSERT INTO (\w+) VALUES\s*\((.+)\)/i;
      const match = line.match(regex);
      if (!match) throw new Error("Invalid INSERT syntax");

      const values = match[2].split(",").map((v) => v.trim());
      const row =  {
        id: parseInt(values[0]),
        name: values[1].replace(/'/g, ""),
        age: parseInt(values[2]),
      };
      users.insert(row);
    } catch (err) {
      console.log("Error:", err.message);
    }

    // SELECT * FROM users WHERE id=1
  } else if (line.toUpperCase().startsWith("SELECT")) {
    try {
      const regex = /SELECT \* FROM (\w+)( WHERE id\s*=\s*(\d+))?/i;
      const match = line.match(regex);
      if (!match) throw new Error("Invalid SELECT syntax");

      const id = match[3] ? parseInt(match[3]) : null;
      if (id) {
        const row = users.search(id);
        if (row) users.printSQL([row]);
        else console.log("No rows found");
      } else {
        users.printAll();
      }
    } catch (err) {
      console.log("Error:", err.message);
    }
  } else if (line.toLowerCase() === "exit") {
    rl.close();
  } else {
    console.log("Unknown command");
  }

  rl.prompt();
}).on("close", () => {
  console.log("Exiting Mini SQL");
  process.exit(0);
});

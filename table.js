const BTree = require("./btree");

class Table {
  constructor(name, columns, rowSize = 18, maxRows = 1024) {
    this.name = name;
    this.columns = columns;
    this.rowSize = rowSize;
    this.buffer = Buffer.alloc(maxRows * rowSize);
    this.rowCount = 0;
    this.index = new BTree(3); // B-Tree on primary key "id"
  }

  insert(row) {
  if (!row.id) throw new Error("Primary key 'id' is required");
//   if (this.index.search(row.id) !== null)
//     throw new Error(`Duplicate id ${row.id}`);

  // 🛠 Fix types
  row.id = parseInt(row.id);
  row.age = parseInt(row.age);
  row.name = String(row.name);

  if (isNaN(row.id) || isNaN(row.age)) {
    throw new Error("id and age must be integers");
  }

  if (row.name.length > 10) {
    throw new Error("Name too long (max 10 chars)");
  }

  const offset = this.rowCount * this.rowSize;

  // Write to buffer
  this.buffer.writeInt32BE(row.id, offset);
  this.buffer.write(row.name.padEnd(10), offset + 4);
  this.buffer.writeInt32BE(row.age, offset + 14);

  this.index.insert(row.id, offset);
  this.rowCount++;
  console.log("Inserted:", row);
}

  search(id) {
    const offset = this.index.search(this.index.root, id);
    if (offset === null) return null;
    const idVal = this.buffer.readInt32BE(offset);
    const name = this.buffer.toString("utf8", offset + 4, offset + 14).trim();
    const age = this.buffer.readInt32BE(offset + 14);
    return { id: idVal, name, age };
  }

  printAll() {
    const rows = [];
    for (let i = 0; i < this.rowCount; i++) {
      const offset = i * this.rowSize;
      rows.push({
        id: this.buffer.readInt32BE(offset),
        name: this.buffer.toString("utf8", offset + 4, offset + 14).trim(),
        age: this.buffer.readInt32BE(offset + 14),
      });
    }
    console.table(rows);
  }

 printSQL(rows) {
  if (!rows.length) return console.log("Empty set");

  const cols = Object.keys(rows[0]);
  console.log("| " + cols.join(" | ") + " |");
  console.log("-".repeat(cols.join(" | ").length + cols.length * 3));

  for (let row of rows) {
    console.log("| " + cols.map(c => row[c]).join(" | ") + " |");
  }
}
}

module.exports = Table;

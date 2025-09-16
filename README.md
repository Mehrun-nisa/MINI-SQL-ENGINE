# 📖 Internals & B-Tree Guide

This project implements a **mini SQL engine** in Node.js with a focus on **learning how databases work under the hood**.  
One of the most important components is the **B-Tree** used for indexing and searching rows efficiently.

---

## 🌳 What is a B-Tree?

A **B-Tree (Balanced Tree)** is a self-balancing tree data structure commonly used in databases and filesystems.  
It maintains data in **sorted order** and allows for:

- **Logarithmic search** (`O(log n)`)
- **Efficient insertions & deletions**
- **Range queries** (scan values between `X` and `Y`)

Unlike a binary search tree (BST), B-Trees are **multi-way trees**:  
- Each node can have **multiple keys** and **multiple children**.  
- Keys are stored in **sorted order** inside a node.  
- Children split the key ranges.

This structure minimizes disk reads and keeps tree height small — which is why real databases like **PostgreSQL, MySQL, and SQLite** use them.

---

## ⚙️ How Insertion Works in This Engine

1. **Find the leaf node** where the new key should go.  
2. Insert the key into the node in sorted order.  
3. If the node overflows (more keys than allowed):  
   - **Split** the node into two.  
   - Move the middle key up to the parent.  
   - If the parent also overflows → repeat until balanced.  

This ensures the tree remains balanced at all times.

---

## 🔎 How Searching Works

To search for a row by `id`:
1. Start at the root node.  
2. Compare the `id` with the keys in the node.  
3. Follow the child pointer that contains the correct range.  
4. Continue until a **leaf node** is reached.  
5. If found → return the record offset (which is used to read the row from memory/disk).  

This makes queries like:
```sql
SELECT * FROM users WHERE id = 2;
```
fast, even with thousands of rows.

---

## 📦 Buffer vs Disk

Currently, rows are stored in a **Buffer (RAM)** for simplicity:  
```js
this.buffer.writeInt32BE(row.id, offset);
this.buffer.write(row.name.padEnd(10), offset + 4);
this.buffer.writeInt32BE(row.age, offset + 14);
this.index.insert(row.id, offset);
```

- **Buffer** = temporary in-memory storage. Fast but volatile (data disappears when program stops).  
- To make it persistent, you’d need to **write the buffer contents to disk** (e.g., `users.db`) using Node’s `fs` module, then reload them on startup.

---

## 🛠️ Future Improvements

- ✅ Implement **disk persistence** (saving/reloading data files).  
- ✅ Add **range queries** (`WHERE id BETWEEN X AND Y`).  
- ✅ Add **deletions** in B-Tree.  
- ✅ Support **different data types** (strings, floats, dates).  
- ✅ Implement a simple **query planner**.

---

## 📚 Resources to Learn More

- [CMU Database Systems Lectures](https://15445.courses.cs.cmu.edu/)  
- [B-Tree Visualization Tool](https://www.cs.usfca.edu/~galles/visualization/BTree.html)  
- [SQLite File Format & B-Tree Pages](https://www.sqlite.org/fileformat.html)  

class BTreeNode {
  constructor(order, leaf = true) {
    this.order = order;
    this.keys = [];
    this.children = [];
    this.leaf = leaf;
    this.pointers = []; // stores buffer offsets for each key
  }
}

class BTree {
  constructor(order = 3) {
    this.order = order;
    this.root = new BTreeNode(order, true);
  }

  insert(key, pointer) {
    let root = this.root;
    if (root.keys.length === this.order - 1) {
      let newRoot = new BTreeNode(this.order, false);
      newRoot.children.push(root);
      this.splitChild(newRoot, 0);
      this.root = newRoot;
      this.insertNonFull(newRoot, key, pointer);
    } else {
      this.insertNonFull(root, key, pointer);
    }
  }

  insertNonFull(node, key, pointer) {
    let i = node.keys.length - 1;

    if (node.leaf) {
      while (i >= 0 && key < node.keys[i]) i--;
      node.keys.splice(i + 1, 0, key);
      node.pointers.splice(i + 1, 0, pointer);
    } else {
      while (i >= 0 && key < node.keys[i]) i--;
      i++;
      if (node.children[i].keys.length === this.order - 1) {
        this.splitChild(node, i);
        if (key > node.keys[i]) i++;
      }
      this.insertNonFull(node.children[i], key, pointer);
    }
  }

  splitChild(parent, index) {
    const fullChild = parent.children[index];
    const t = Math.floor(this.order / 2);

    let newChild = new BTreeNode(this.order, fullChild.leaf);

    parent.keys.splice(index, 0, fullChild.keys[t]);
    parent.pointers.splice(index, 0, fullChild.pointers[t]);
    newChild.keys = fullChild.keys.splice(t + 1);
    newChild.pointers = fullChild.pointers.splice(t + 1);

    if (!fullChild.leaf) {
      newChild.children = fullChild.children.splice(t + 1);
    }

    fullChild.keys.splice(t);
    fullChild.pointers.splice(t);
    parent.children.splice(index + 1, 0, newChild);
  }

  search(node = this.root, key) {
    let i = 0;
    while (i < node.keys.length && key > node.keys[i]) i++;

    if (i < node.keys.length && key === node.keys[i]) return node.pointers[i];

    if (node.leaf) return null;
    return this.search(node.children[i], key);
  }
}

module.exports = BTree;

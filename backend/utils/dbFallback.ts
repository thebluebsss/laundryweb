import fs from "fs";
import path from "path";
import mongoose from "mongoose";

const DB_FILE = path.join(process.cwd(), "local-preview-db.json");

// Ensure local-preview-db.json exists with correct schemas
function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(
        DB_FILE,
        JSON.stringify({
          users: [],
          bookings: [],
          orders: [],
          products: [
            {
              _id: "prod-1",
              name: "Nước giặt mộc mạc hữu cơ",
              description: "Thành phần thiên nhiên lành tính cho da em bé nhạy cảm",
              price: 135000,
              originalPrice: 155000,
              category: "detergent",
              stock: 50,
              unit: "Chai",
              isActive: true,
              createdAt: new Date().toISOString()
            },
            {
              _id: "prod-2",
              name: "Nước xả vải mây trắng thơm lâu",
              description: "Hương hoa mộc mạc thơm dịu dàng dài lâu suốt ngày dài rực rỡ",
              price: 95000,
              originalPrice: 110000,
              category: "softener",
              stock: 35,
              unit: "Chai",
              isActive: true,
              createdAt: new Date().toISOString()
            }
          ],
          equipment: [],
          payments: []
        }, null, 2),
        "utf8"
      );
    }
    const content = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(content);
  } catch (err) {
    return { users: [], bookings: [], orders: [], products: [], equipment: [], payments: [] };
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to write to fallback DB", err);
  }
}

function matchQuery(item: any, query: any): boolean {
  if (!query) return true;
  for (const key of Object.keys(query)) {
    if (key === "$or" && Array.isArray(query.$or)) {
      const matchOr = query.$or.some((subQuery) => matchQuery(item, subQuery));
      if (!matchOr) return false;
      continue;
    }
    const queryVal = query[key];
    const itemVal = item[key];

    if (queryVal instanceof RegExp) {
      if (!queryVal.test(itemVal || "")) return false;
    } else if (typeof queryVal === "object" && queryVal !== null) {
      // Basic support for $in, etc.
      if (Array.isArray(queryVal.$in)) {
        if (!queryVal.$in.includes(itemVal)) return false;
      }
    } else {
      if (itemVal !== queryVal) return false;
    }
  }
  return true;
}

export class SimulatedDoc {
  [key: string]: any;
  private _collection: string;

  constructor(collection: string, data: any) {
    Object.assign(this, data);
    this._collection = collection;
    if (!this._id && !this.id) {
      this._id = "fallback-id-" + Math.random().toString(36).substring(2, 10);
    }
  }

  get id() {
    return this._id;
  }

  async save() {
    const db = readDb();
    const items = db[this._collection] || [];
    const index = items.findIndex((i: any) => i._id === this._id);
    const plainObj = this.toObject();
    if (index >= 0) {
      items[index] = plainObj;
    } else {
      items.push(plainObj);
    }
    db[this._collection] = items;
    writeDb(db);
    return this;
  }

  toObject() {
    const copy = { ...this };
    delete copy._collection;
    return copy;
  }

  toJSON() {
    return this.toObject();
  }

  select() {
    return this;
  }
}

// Emulated Query object for chaining like sort, skip, limit, select
class SimulatedQuery {
  private items: any[];
  private _collection: string;

  constructor(collection: string, items: any[]) {
    this._collection = collection;
    this.items = items.map(item => new SimulatedDoc(collection, item));
  }

  sort(sortObj: any) {
    if (sortObj && typeof sortObj === "object") {
      const field = Object.keys(sortObj)[0];
      const order = sortObj[field];
      this.items.sort((a, b) => {
        const valA = a[field];
        const valB = b[field];
        if (valA < valB) return order === -1 ? 1 : -1;
        if (valA > valB) return order === -1 ? -1 : 1;
        return 0;
      });
    }
    return this;
  }

  skip(n: number) {
    this.items = this.items.slice(n);
    return this;
  }

  limit(n: number) {
    this.items = this.items.slice(0, n);
    return this;
  }

  select(fieldsString?: string) {
    // Simple projection if needed
    return this;
  }

  // Support thenable for Promise.all or awaiting
  then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
    return Promise.resolve(this.items).then(onfulfilled, onrejected);
  }
}

// Generate the fallback query methods for a given collection
export function createModelFallback(collection: string) {
  return {
    find: function (query?: any) {
      const db = readDb();
      const items = db[collection] || [];
      const filtered = items.filter((item: any) => matchQuery(item, query));
      return new SimulatedQuery(collection, filtered);
    },

    findOne: async function (query?: any) {
      const db = readDb();
      const items = db[collection] || [];
      const matched = items.find((item: any) => matchQuery(item, query));
      return matched ? new SimulatedDoc(collection, matched) : null;
    },

    findById: async function (id: string) {
      const db = readDb();
      const items = db[collection] || [];
      const matched = items.find((item: any) => item._id === id || item.id === id);
      return matched ? new SimulatedDoc(collection, matched) : null;
    },

    create: async function (data: any) {
      const db = readDb();
      const items = db[collection] || [];
      const newObj = {
        _id: "id-" + Math.random().toString(36).substring(2, 11),
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      items.push(newObj);
      db[collection] = items;
      writeDb(db);
      return new SimulatedDoc(collection, newObj);
    },

    findByIdAndUpdate: async function (id: string, update: any, options?: any) {
      const db = readDb();
      const items = db[collection] || [];
      const index = items.findIndex((item: any) => item._id === id || item.id === id);
      if (index === -1) return null;
      
      const updatedItem = {
        ...items[index],
        ...(update.$set || update),
        updatedAt: new Date().toISOString()
      };
      
      items[index] = updatedItem;
      db[collection] = items;
      writeDb(db);
      return new SimulatedDoc(collection, updatedItem);
    },

    countDocuments: async function (query?: any) {
      const db = readDb();
      const items = db[collection] || [];
      return items.filter((item: any) => matchQuery(item, query)).length;
    }
  };
}

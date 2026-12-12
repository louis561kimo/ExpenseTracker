import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

// 開發模式下 hot reload 會重複執行模組，把連線快取在 global 上避免開一堆連線
const globalForMongoose = globalThis as typeof globalThis & {
  mongooseConn?: Promise<typeof mongoose>;
};

export function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("請在 .env.local 設定 MONGODB_URI");
  }
  if (!globalForMongoose.mongooseConn) {
    globalForMongoose.mongooseConn = mongoose
      .connect(MONGODB_URI, { dbName: process.env.MONGODB_DB })
      .catch((err) => {
        globalForMongoose.mongooseConn = undefined;
        throw err;
      });
  }
  return globalForMongoose.mongooseConn;
}

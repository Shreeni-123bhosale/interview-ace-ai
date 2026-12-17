import dns from "dns";
import mongoose from "mongoose";

const PUBLIC_DNS_SERVERS = ["8.8.8.8", "1.1.1.1"];

function isSrvLookupError(error) {
  return error?.syscall === "querySrv" || /querySrv/.test(error?.message || "");
}

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is not configured in server/.env");
  }

  let connection;

  try {
    connection = await mongoose.connect(mongoUri);
  } catch (error) {
    // Some machines (VPNs, local DNS proxies) point Node at a DNS server that
    // cannot answer the SRV lookup a mongodb+srv:// URI needs. Retry once
    // with public DNS servers before giving up.
    if (!mongoUri.startsWith("mongodb+srv://") || !isSrvLookupError(error)) {
      throw error;
    }

    console.warn(
      `MongoDB SRV lookup failed (${error.code || error.message}) using DNS ${dns.getServers().join(", ")}. Retrying with public DNS...`
    );
    dns.setServers(PUBLIC_DNS_SERVERS);
    connection = await mongoose.connect(mongoUri);
  }

  console.log(`MongoDB connected: ${connection.connection.host}`);
}

export default connectDB;

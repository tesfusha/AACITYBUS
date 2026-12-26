import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { ROUTES } from "./src/data.js"; // Import routes dynamically

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Fallback to the provider's Assistant Token if not found in environment settings
const ASSISTANT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "8890463569:AAFJCb70MOgBlpSCIz3aDY7-PiPVFX6Gbtc";

let botInfo: any = { username: "Assistant", first_name: "Addis Bus Assistant" };
let isConnected = false;
let pollingError: string | null = null;
let lastUpdateId = 0;

// Logs registry
interface ConsoleLog {
  id: string;
  timestamp: string;
  type: "info" | "in" | "out" | "error";
  text: string;
}

const consoleLogs: ConsoleLog[] = [];
const botStats = {
  messagesReceived: 0,
  messagesSent: 0,
  activeChatIds: new Set<number>(),
};

// Registered Users registry
interface RegisteredUser {
  id: string; // ANB-XXXXX format
  name: string;
  phone: string;
  chatId: number;
  registeredAt: string;
  homeLocation?: string;
  workLocation?: string;
}

interface SessionState {
  step: "idle" | "awaiting_name" | "awaiting_phone";
  tempName?: string;
}

const registeredUsers: RegisteredUser[] = [
  {
    id: "ANB-38291",
    name: "Abebe Kebede",
    phone: "+251911223344",
    chatId: 1948291,
    registeredAt: "08:34 AM 2026-06-17"
  },
  {
    id: "ANB-84729",
    name: "Marta Alula",
    phone: "+251912556677",
    chatId: 2847192,
    registeredAt: "09:12 AM 2026-06-17"
  }
];

const userSessions = new Map<number, SessionState>();

function addLog(type: "info" | "in" | "out" | "error", text: string) {
  const log: ConsoleLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    timestamp: new Date().toLocaleTimeString(),
    type,
    text,
  };
  consoleLogs.push(log);
  if (consoleLogs.length > 40) consoleLogs.shift();
  console.log(`[BOT LOG] [${type.toUpperCase()}] ${text}`);
}

addLog("info", "Assistant server booting up...");
addLog("info", "Network services initialized...");

// Fuzzy matching logic mirroring the client search logic
const fuzzyMatch = (str: string, pattern: string) => {
  pattern = pattern.replace(/\s+/g, "").toLowerCase();
  str = str.toLowerCase();
  let patternIdx = 0;
  let strIdx = 0;
  while (patternIdx < pattern.length && strIdx < str.length) {
    if (pattern[patternIdx] === str[strIdx]) patternIdx++;
    strIdx++;
  }
  return patternIdx === pattern.length;
};

// Response processor matching users' queries to Bus Routes
function buildResponseText(userMessage: string, chatId: number = 0): { text: string; matchedRoute?: any } {
  let queryText = userMessage.trim();
  let query = queryText.toLowerCase();

  // Normalize query: remove common filler words for better matching
  let searchTerms = query
    .replace(/\bbus\b/g, "")
    .replace(/\broute\b/g, "")
    .replace(/\bto\b/g, "")
    .replace(/\bgo\b/g, "")
    .replace(/\bfrom\b/g, "")
    .replace(/\bshow\b/g, "")
    .replace(/\bfind\b/g, "")
    .replace(/\bme\b/g, "")
    .trim();

  // Handle step-by-step registration session
  const session = userSessions.get(chatId) || { step: "idle" };

  if (session.step === "awaiting_name") {
    if (queryText.length < 2) {
      return { text: "⚠️ <b>Invalid Name:</b> Name must be at least 2 characters. Please send your Full Name again." };
    }
    session.step = "awaiting_phone";
    session.tempName = queryText;
    userSessions.set(chatId, session);
    return { text: `📞 <b>Anbessa Bus Registration - Step 2:</b>\nThank you, <b>${queryText}</b>!\n\nNow, please send your <b>Phone Number</b> (e.g., <code>0911223344</code> or <code>+251911223344</code>) to complete activation.` };
  }

  if (session.step === "awaiting_phone") {
    if (queryText.length < 8) {
      return { text: "⚠️ <b>Invalid Phone:</b> Please enter a valid phone number (at least 8 digits). Please send your Phone Number again." };
    }
    const name = session.tempName || "Unknown";
    const passengerId = `ANB-${Math.floor(Math.random() * 90000 + 10000)}`;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " " + new Date().toLocaleDateString();

    const newUser: RegisteredUser = {
      id: passengerId,
      name,
      phone: queryText,
      chatId,
      registeredAt: nowStr
    };
    registeredUsers.push(newUser);
    userSessions.set(chatId, { step: "idle" });

    return {
      text: `🎉 <b>Anbessa Commuter Registry Complete!</b>\n\n• <b>Passenger Name:</b> ${name}\n• <b>Phone Number:</b> ${queryText}\n• <b>Passenger ID:</b> <code>${passengerId}</code>\n• <b>Status:</b> Regular Registered Commuter 🚌\n• <b>Active Fare Wallet:</b> 50.00 ETB 💳\n\n<i>Welcome to Anbessa Bus services!</i>`
    };
  }

  // Normalize custom keyboard button text from the Assistant chat menu
  if (query.includes("search")) {
    query = "search";
  } else if (query.includes("famous") || query.includes("popular")) {
    query = "famous";
  } else if (query.includes("profile")) {
    query = "profile";
  } else if (query.includes("developer") || query.includes("dev")) {
    query = "developer";
  } else if (query.includes("help") || query.includes("guide")) {
    query = "help";
  } else if (query.includes("register") || query === "/register" || query.includes("ምዝገባ") || query.includes("ልመዘገብ") || query.includes("መመዝገብ")) {
    query = "register";
  } else if (query.includes("users") || query === "/users" || query.includes("registered") || query.includes("commuters")) {
    query = "users";
  }

  // --- Admin Registered Users List Control ---
  if (query === "users") {
    const ADMIN_ID = 1274169510;
    if (chatId === ADMIN_ID) {
      if (registeredUsers.length === 0) {
        return { text: "👥 <b>Anbessa Registered Commuters:</b>\n\nNo commuters registered in current live memory." };
      }
      let details = `👥 <b>Anbessa Bus Registered Commuters Listing:</b>\n\n`;
      details += `Logged <b>${registeredUsers.length} active custom accounts</b>:\n\n`;
      registeredUsers.forEach((usr, idx) => {
        details += `<b>${idx + 1}. ${usr.name}</b>\n   📞 Phone: <code>${usr.phone}</code>\n   🆔 Passenger ID: <code>${usr.id}</code> (Chat: <code>${usr.chatId}</code>)\n   📅 Registered: ${usr.registeredAt}\n\n`;
      });
      return { text: details };
    } else {
      return {
        text: `❌ <b>Access Denied:</b> This command is restricted to the Anbessa Bus Administrator.\n\nYour current simulated Chat ID is <code>${chatId}</code>, but the required Admin ID is <code>1274169510</code>.`
      };
    }
  }

  // --- Register Init Command ---
  if (query === "register") {
    const existing = registeredUsers.find(u => u.chatId === chatId);
    if (existing) {
      return { text: `👋 <b>You are already registered!</b>\n\n• <b>Name:</b> ${existing.name}\n• <b>Phone:</b> ${existing.phone}\n• <b>Passenger ID:</b> <code>${existing.id}</code>\n\nTo update your records, please use the Profile tab.` };
    }
    userSessions.set(chatId, { step: "awaiting_name" });
    return { text: "📝 <b>Addis City Bus Registration - Step 1:</b>\n\nPlease type and send your <b>Full Name</b>." };
  }

  const busQueryId = searchTerms.trim();

  // 1. Welcome / Help Command
  if (query === "/start" || query === "help" || query === "/help" || query.includes("የአጠቃቀም መመሪያ") || query.includes("እንዴት")) {
    const welcome = `🤖 <b>እንኳን ወደ አዲስ ባስ ረዳት በደህና መጡ! | Welcome to Addis Bus Assistant!</b> 🚌🇪🇹\n\nI can help you look up schedules, routes, stops, and distances for all <b>115 registered bus lines</b> in Addis Ababa.\n\n<b>How to interact with me:</b>\n• Send any bus number (e.g. <code>48</code>, <code>22</code>, <code>115</code>) for a complete route list.\n• Send any place or terminal (e.g. <code>Piazza</code>, <code>Mexico</code>, <code>Bole</code>) to view all corresponding buses.\n• Tap <b>Famous routes</b> to view top commutes.\n• Tap <b>Search</b> to see how to look up paths.\n• Tap <b>Profile</b> to view your commuter status!\n\nSafe and easy travelling! 🗺️`;
    return { text: welcome };
  }

  // 1.1 Search Command
  if (query === "search") {
    const searchMsg = `🔍 <b>የአውቶቡስ ፍለጋ | Bus Search Engine:</b>\n\nTo find any route, please type and send us:\n• <b>Bus Number</b> (e.g., <code>48</code> or <code>115</code>)\n• <b>Destination station</b> (e.g., <code>Piazza</code> or <code>Mexico</code>)\n\nGive it a try! Send your location or preferred bus number now.`;
    return { text: searchMsg };
  }

  // 1.2 Profile Command
  if (query === "profile") {
    const isReg = registeredUsers.find(u => u.chatId === chatId);
    if (isReg) {
      const profileMsg = `👤 <b>የተጠቃሚ መልክት | Commuter Profile:</b>\n\n• <b>Passenger Name:</b> ${isReg.name}\n• <b>Phone:</b> ${isReg.phone}\n• <b>Passenger ID:</b> <code>${isReg.id}</code>\n• <b>Rider Status:</b> Verified Commuter ✅\n• <b>Active Fare Wallet:</b> 120.00 ETB 💳\n\n<i>Thank you for commuting with Addis City Bus!</i>`;
      return { text: profileMsg };
    }
    const profileMsg = `👤 <b>የተጠቃሚ መገለጫ | Addis Commuter Profile:</b>\n\n• <b>Passenger ID:</b> #ADD-Temporary\n• <b>Rider Status:</b> Guest Commuter 🚌\n• <b>Account Verification:</b> Active ✅\n• <b>Active Fare Wallet:</b> 0.00 ETB 💳\n\n<i>Safe and smart travelling! Use the Trip Planner to find the best routes.</i>`;
    return { text: profileMsg };
  }

  // 1.3 Developer Command
  if (query === "developer" || query === "dev") {
    const devMsg = `💻 <b>የአዘጋጅ መረጃ | Developer Profile:</b>\n\n• <b>Developed by:</b> Tesfaye Tilahun (@tesfusha) 💻🇪🇹\n• <b>Framework:</b> React & Tailwind CSS\n• <b>Backend Daemon:</b> Web-based Chat Assistant\n\n<i>Anbessa Bus Navigator is custom designed for high-performance navigation!</i>`;
    return { text: devMsg };
  }

  // 2. Famous Routes command
  if (query === "famous" || query.includes("famous routes") || query.includes("ተወዳጅ")) {
    const populars = ROUTES.filter((r) => r.popular).slice(0, 6);
    let out = "🌟 <b>Famous & High-Demand Bus Routes in Addis:</b>\n\n";
    populars.forEach((r) => {
      out += `🚌 <b>Route ${r.id}</b>: ${r.name} (${r.distance})\n`;
    });
    out += `\n💡 To view stops details, reply with the bus number directly (e.g. <code>${populars[0]?.id || "35"}</code>).`;
    return { text: out };
  }

  // 3. List command
  if (query === "list" || query === "/list" || query === "routes") {
    let out = "📋 <b>Anbessa City Bus Lines Directory (1 to 20):</b>\n\n";
    ROUTES.slice(0, 20).forEach((r) => {
      out += `• <b>Bus ${r.id}</b>: ${r.name}\n`;
    });
    out += "\n👉 Reply with any number for stops, or type \"list routes 21-40\" to keep searching.";
    return { text: out };
  }

  // 4. Exact match of a Bus route number (e.g., "115")
  const exactRoute = ROUTES.find((r) => r.id === busQueryId);
  if (exactRoute) {
    const stopsList = exactRoute.stops.join(" ➔ ");
    const text = `🎯 <b>Anbessa Bus - Route ${exactRoute.id}</b>\n\n🗺️ <b>Path</b>: ${exactRoute.name}\n🚇 <b>Departure Station</b>: ${exactRoute.stops[0] || "N/A"}\n🏁 <b>Terminal</b>: ${exactRoute.stops[exactRoute.stops.length - 1] || "N/A"}\n\n📍 <b>All Route Stops in order</b>:\n${stopsList}\n\n📏 <b>Total Distance</b>: ${exactRoute.distance}\n⏱️ <b>Approx. Duration</b>: ${exactRoute.time}\n\n<i>Live simulated map is accessible on our web platform!</i>`;
    return { text, matchedRoute: exactRoute };
  }

  // 5. Search by Place name
  const matches = ROUTES.filter(
    (r) =>
      r.name.toLowerCase().includes(searchTerms) ||
      r.stops.some((s) => s.toLowerCase().includes(searchTerms) || fuzzyMatch(s, searchTerms))
  );

  if (matches.length > 0) {
    const subset = matches.slice(0, 6);
    let response = `🔍 <b>Search results for: "${userMessage}"</b>\n\nFound <b>${matches.length} matches</b>. Here are the top routes connected here:\n\n`;
    subset.forEach((sub) => {
      response += `🚍 <b>Route ${sub.id}</b>: ${sub.name} (${sub.distance || ""})\n`;
    });
    if (matches.length > 6) {
      response += `\n<i>+ ${matches.length - 6} more routes found. Refine your search!</i>`;
    }
    response += `\n👉 Select or reply with any route number (e.g. <code>${subset[0].id}</code>) to view detailed stops list!`;
    return { text: response };
  }

  // 6. Fallback
  const fallback = `🤷 <b>Unsupported location or route: "${userMessage}"</b>\n\nI couldn't locate any bus routes or terminals that match that name.\n\nType a known terminal (e.g. <b>Piazza</b>, <b>Mexico</b>, <b>Megenagna</b>, <b>Merkato</b>) or send a route number (e.g. <b>115</b>, <b>48</b>, <b>22</b>) to try again!`;
  return { text: fallback };
}

// REST endpoints for React Client App Integration
app.get("/api/bot-status", (req, res) => {
  res.json({
    isConnected,
    botInfo,
    pollingError,
    stats: {
      messagesReceived: botStats.messagesReceived,
      messagesSent: botStats.messagesSent,
      activeUsersCount: botStats.activeChatIds.size,
    },
    logs: consoleLogs,
    tokenMasked: `****:xxxxxx`,
  });
});

// Chat Bot Interaction Endpoint
app.post("/api/chat", (req, res) => {
  const { text, chatId } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  const numericChatId = chatId ? Number(chatId) : 1234567;
  addLog("in", `[Web Assistant] (Chat ID: ${numericChatId}): ${text}`);
  botStats.messagesReceived++;

  const reply = buildResponseText(text, numericChatId);
  addLog("out", `Reply to Chat ID ${numericChatId}: ${reply.text.substring(0, 100)}...`);
  botStats.messagesSent++;

  res.json({
    userText: text,
    botReply: reply.text,
    matchedRoute: reply.matchedRoute,
  });
});

// REST endpoints for registered user management
app.get("/api/registered-users", (req, res) => {
  res.json({ users: registeredUsers });
});

app.post("/api/register-user", (req, res) => {
  const { name, phone, chatId } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: "Name and Phone are required" });
  }

  const passengerId = `ANB-${Math.floor(Math.random() * 90000 + 10000)}`;
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " " + new Date().toLocaleDateString();

  const newUser: RegisteredUser = {
    id: passengerId,
    name,
    phone,
    chatId: chatId ? Number(chatId) : Math.floor(Math.random() * 900000000 + 100000000),
    registeredAt: nowStr
  };

  registeredUsers.push(newUser);
  addLog("info", `Admin added user to registry: ${name} (${phone})`);
  res.json({ success: true, user: newUser });
});





// Start the full-stack server application
async function startServer() {
  // 1. Vite middleware configuration for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // 2. Server listen handler on Port 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Anbessa server] Live routing services online on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start the Express server:", err);
});

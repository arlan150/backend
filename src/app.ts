import express from "express"
import cors from "cors";
import { auth } from "./lib/auth";
import { toNodeHandler } from "better-auth/node";
import clientsRoutes from "./routes/clients.routes";
import companyRoutes from "./routes/company.routes";
import path from "path";
import productsRoutes from "./routes/products.routes";
import invoicesRoutes from "./routes/invoices.routes";


const app = express()

app.use(
  cors({
    origin: "http://localhost:5173", // Replace with your frontend's origin
    methods: ["GET", "POST", "PUT", "DELETE"], // Specify allowed HTTP methods
    credentials: true, // Allow credentials (cookies, authorization headers, etc.)
  })
);
app.use("/uploads", express.static(path.join(process.cwd(), "public/uploads")));

app.use(express.json())
app.all("/api/auth/*splat", toNodeHandler(auth));

app.get("/api/health", (req, res) => {
  res.json({ status: "API is running" });
});
app.use("/api/clients", clientsRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/invoices", invoicesRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "API fonctionne"
  })
})

export default app
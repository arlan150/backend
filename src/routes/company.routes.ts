import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { getCompany, createCompany, updateCompany } from "../controllers/company.controller";

const router = Router();

// Configuration de Multer
const uploadDir = path.join(process.cwd(), "public/uploads/logos");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "logo-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

router.get("/", getCompany);
router.post("/", upload.single("logo"), createCompany);
router.put("/:id", upload.single("logo"), updateCompany);

export default router;
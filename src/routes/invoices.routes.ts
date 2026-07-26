import { Router } from "express";
import { getInvoices, createInvoice, deleteInvoice, getInvoiceById, updateInvoice } from "../controllers/invoices.controller";

const router = Router();

router.get("/", getInvoices);
router.post("/", createInvoice);
router.delete("/:id", deleteInvoice);
router.get("/:id", getInvoiceById);
router.put("/:id", updateInvoice);

export default router;
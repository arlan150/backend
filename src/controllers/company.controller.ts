import { Request, Response } from "express";
import { prisma } from "../db/client";
import { auth } from "../lib/auth";
import { companySchema } from "../schemas/company.schema";
import fs from "fs";
import path from "path";

const getHeaders = (req: Request): Headers => {
  const headers = new Headers();
  Object.entries(req.headers).forEach(([key, value]) => {
    if (value) {
      if (Array.isArray(value)) {
        value.forEach((v) => headers.append(key, v));
      } else {
        headers.set(key, value);
      }
    }
  });
  return headers;
};

// Récupérer le profil de l'entreprise
export const getCompany = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });
    res.json(company);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// Créer le profil de l'entreprise
export const createCompany = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const parsed = companySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    }

    const existingCompany = await prisma.company.findUnique({ where: { userId: session.user.id } });
    if (existingCompany) return res.status(400).json({ error: "L'entreprise existe déjà" });

    const company = await prisma.company.create({
      data: {
        ...parsed.data,
        logo: req.file ? `/uploads/logos/${req.file.filename}` : null,
        userId: session.user.id,
      },
    });
    res.status(201).json(company);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// Modifier le profil de l'entreprise
export const updateCompany = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const id = req.params.id as string;
    const parsed = companySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    }

    const existingCompany = await prisma.company.findUnique({ where: { id, userId: session.user.id } });
    if (!existingCompany) return res.status(404).json({ error: "Entreprise introuvable" });

    // Suppression de l'ancien logo si un nouveau est uploadé
    if (req.file && existingCompany.logo) {
                const oldLogoPath = path.join(process.cwd(), "public", existingCompany.logo);

      if (fs.existsSync(oldLogoPath)) {
        fs.unlinkSync(oldLogoPath);
      }
    }

    const company = await prisma.company.update({
      where: { id, userId: session.user.id },
      data: {
        ...parsed.data,
        logo: req.file ? `/uploads/logos/${req.file.filename}` : existingCompany.logo,
      },
    });
    res.json(company);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};
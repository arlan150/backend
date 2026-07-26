import { Request, Response } from "express";
import { prisma } from "../db/client";
import { auth } from "../lib/auth";
import { productSchema } from "../schemas/product.schema";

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

export const getProducts = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const products = await prisma.product.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    }

    const product = await prisma.product.create({
      data: {
        ...parsed.data,
        userId: session.user.id,
      },
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const id = req.params.id as string;
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    }

    const product = await prisma.product.update({
      where: { id, userId: session.user.id },
      data: parsed.data,
    });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const id = req.params.id as string;
    await prisma.product.delete({
      where: { id, userId: session.user.id },
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};
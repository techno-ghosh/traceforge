import { Router, json } from "express";
import { register } from "../controllers/authController";

const router = Router();

router.post("/register", json({ limit: "16kb" }), register);

export default router;
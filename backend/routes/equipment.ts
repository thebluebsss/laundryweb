import express from "express";
import * as equipmentController from "../controllers/equipmentController";
import { authenticateToken, requireAdmin } from "../middleware/auth";
import { validate } from "../utils/validators";
import {
  createEquipmentSchema,
  updateEquipmentSchema,
} from "../utils/validators";

const router = express.Router();

router.get(
  "/",
  authenticateToken as any,
  requireAdmin as any,
  equipmentController.getEquipment,
);

router.get(
  "/:id",
  authenticateToken as any,
  requireAdmin as any,
  equipmentController.getEquipmentById,
);

router.post(
  "/",
  authenticateToken as any,
  requireAdmin as any,
  validate(createEquipmentSchema),
  equipmentController.createEquipment,
);

router.patch(
  "/:id",
  authenticateToken as any,
  requireAdmin as any,
  validate(updateEquipmentSchema),
  equipmentController.updateEquipment,
);

router.delete(
  "/:id",
  authenticateToken as any,
  requireAdmin as any,
  equipmentController.deleteEquipment,
);

export default router;

const express = require("express");
const controller = require("../controllers/prediction.controller");

const router = express.Router();

// Estado del servicio
router.get("/health", controller.health);
router.get("/ready", controller.ready);

// Modelo
router.get("/features", controller.getFeatures);

// Predicciones
router.post("/predictions", controller.predict);
router.get("/predictions", controller.getPredictions);
router.get("/predictions/:id", controller.getPredictionById);

module.exports = router;
'use strict';

const mongoose = require("mongoose");
const predictionService = require("../services/prediction.service");

// Comprobar que el servidor responde
function health(req, res) {
    res.json({ status: "ok" });
}

// Comprobar que el modelo y la base de datos están listos
function ready(req, res) {
    const modelo = predictionService.isModelReady();
    const baseDatos = mongoose.connection.readyState === 1;

    if (modelo && baseDatos) {
        return res.json({ status: "ready" });
    }

    res.status(503).json({ status: "not ready", modelo, baseDatos });
}

// Consultar características
function getFeatures(req, res) {
    res.json({
        features: predictionService.getFeatures()
    });
}

// Procesar petición de predicción
async function predict(req, res) {
    try {
        const { features, meta } = req.body || {};

        const guardada = await predictionService.predict(features, meta || {});

        res.status(201).json({
            predictionId: guardada._id,
            prediction: guardada.prediction,
            timestamp: guardada.createdAt,
            latencyMs: guardada.latencyMs
        });

    } catch (error) {
        console.error(error);

        res.status(error.status || 500).json({
            error: error.status === 400
                ? error.message
                : "Error al ejecutar la predicción"
        });
    }
}

module.exports = {
    health,
    ready,
    getFeatures,
    predict
};
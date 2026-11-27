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

// Listar todas las predicciones guardadas
async function getPredictions(req, res) {
    try {
        const predicciones = await predictionService.obtenerPredicciones();
        res.status(200).json({ predictions: predicciones });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// Obtener una predicción por id
async function getPredictionById(req, res) {
    const { id } = req.params;

    // Evitar el CastError si el id no tiene formato de ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Identificador no válido" });
    }

    try {
        const prediccion = await predictionService.obtenerPrediccionPorId(id);

        if (!prediccion) {
            return res.status(404).json({ error: "La predicción no existe" });
        }

        res.status(200).json({ prediction: prediccion });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = {
    health,
    ready,
    getFeatures,
    predict,
    getPredictions,
    getPredictionById
};
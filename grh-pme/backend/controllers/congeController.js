// backend/controllers/congeController.js
const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*, CONCAT(e.prenom, ' ', e.nom) AS employe_nom, d.nom AS departement
      FROM conges c
      JOIN employes e ON c.employe_id = e.id
      LEFT JOIN departements d ON e.departement_id = d.id
      ORDER BY c.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getByEmploye = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM conges WHERE employe_id = ? ORDER BY created_at DESC', [req.params.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { employe_id, date_debut, date_fin, type_conge, motif } = req.body;
    if (!employe_id || !date_debut || !date_fin || !type_conge) {
      return res.status(400).json({ message: 'Champs obligatoires manquants.' });
    }
    if (new Date(date_fin) <= new Date(date_debut)) {
      return res.status(400).json({ message: 'La date de fin doit être après la date de début.' });
    }
    const [result] = await db.query(
      'INSERT INTO conges (employe_id, date_debut, date_fin, type_conge, motif) VALUES (?, ?, ?, ?, ?)',
      [employe_id, date_debut, date_fin, type_conge, motif]
    );
    res.status(201).json({ id: result.insertId, message: 'Demande de congé soumise.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

exports.updateStatut = async (req, res) => {
  try {
    const { statut } = req.body;
    if (!['approuve', 'refuse'].includes(statut)) {
      return res.status(400).json({ message: 'Statut invalide.' });
    }
    await db.query(
      'UPDATE conges SET statut = ?, valide_par = ? WHERE id = ?',
      [statut, req.user.id, req.params.id]
    );
    res.json({ message: `Congé ${statut}.` });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM conges WHERE id = ? AND statut = "en_attente"', [req.params.id]);
    if (result.affectedRows === 0) return res.status(400).json({ message: 'Impossible de supprimer ce congé.' });
    res.json({ message: 'Congé supprimé.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// backend/controllers/paieController.js
const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { mois, annee } = req.query;
    let query = `
      SELECT p.*, CONCAT(e.prenom, ' ', e.nom) AS employe_nom, e.poste
      FROM paie p
      JOIN employes e ON p.employe_id = e.id
      WHERE 1=1
    `;
    const params = [];
    if (mois) { query += ' AND p.mois = ?'; params.push(mois); }
    if (annee) { query += ' AND p.annee = ?'; params.push(annee); }
    query += ' ORDER BY e.nom';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { employe_id, mois, annee, salaire_base, prime = 0, retenue = 0 } = req.body;
    if (!employe_id || !mois || !annee || !salaire_base) {
      return res.status(400).json({ message: 'Champs obligatoires manquants.' });
    }
    const [result] = await db.query(
      'INSERT INTO paie (employe_id, mois, annee, salaire_base, prime, retenue) VALUES (?, ?, ?, ?, ?, ?)',
      [employe_id, mois, annee, salaire_base, prime, retenue]
    );
    res.status(201).json({ id: result.insertId, message: 'Fiche de paie créée.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Une fiche de paie existe déjà pour ce mois.' });
    }
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

exports.updateStatut = async (req, res) => {
  try {
    await db.query(
      'UPDATE paie SET statut = "paye", date_paiement = CURDATE() WHERE id = ?',
      [req.params.id]
    );
    res.json({ message: 'Paiement confirmé.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// Génération en masse pour un mois
exports.genererMasse = async (req, res) => {
  try {
    const { mois, annee } = req.body;
    const [employes] = await db.query('SELECT id, salaire_base FROM employes WHERE actif = TRUE');
    let created = 0;
    for (const emp of employes) {
      try {
        await db.query(
          'INSERT IGNORE INTO paie (employe_id, mois, annee, salaire_base) VALUES (?, ?, ?, ?)',
          [emp.id, mois, annee, emp.salaire_base]
        );
        created++;
      } catch (e) { /* skip duplicates */ }
    }
    res.json({ message: `${created} fiches de paie générées pour ${mois}/${annee}.` });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

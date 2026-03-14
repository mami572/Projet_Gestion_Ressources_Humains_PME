// backend/controllers/departementController.js
const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT d.*, CONCAT(e.prenom, ' ', e.nom) AS manager_nom,
             COUNT(emp.id) AS nb_employes
      FROM departements d
      LEFT JOIN employes e ON d.manager_id = e.id
      LEFT JOIN employes emp ON emp.departement_id = d.id AND emp.actif = TRUE
      GROUP BY d.id
      ORDER BY d.nom
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { nom, description, manager_id } = req.body;
    if (!nom) return res.status(400).json({ message: 'Nom du département requis.' });
    const [result] = await db.query(
      'INSERT INTO departements (nom, description, manager_id) VALUES (?, ?, ?)',
      [nom, description, manager_id || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Département créé.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { nom, description, manager_id } = req.body;
    await db.query(
      'UPDATE departements SET nom=?, description=?, manager_id=? WHERE id=?',
      [nom, description, manager_id || null, req.params.id]
    );
    res.json({ message: 'Département mis à jour.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM departements WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Département introuvable.' });
    res.json({ message: 'Département supprimé.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

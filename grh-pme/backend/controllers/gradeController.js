// backend/controllers/gradeController.js
const db = require('../config/db');

// GET /api/grades
exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT g.*, COUNT(e.id) AS nb_employes
      FROM grades g
      LEFT JOIN employes e ON e.grade_id = g.id AND e.actif = TRUE
      GROUP BY g.id
      ORDER BY g.niveau ASC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/grades/:id
exports.getById = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM grades WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Grade introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/grades
exports.create = async (req, res) => {
  try {
    const { nom_grade, niveau, salaire_min, salaire_max } = req.body;
    if (!nom_grade || !niveau || !salaire_min || !salaire_max) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
    }
    if (Number(salaire_min) >= Number(salaire_max)) {
      return res.status(400).json({ message: 'Le salaire min doit être inférieur au salaire max.' });
    }
    if (niveau < 1 || niveau > 10) {
      return res.status(400).json({ message: 'Le niveau doit être entre 1 et 10.' });
    }
    // Vérifier que le niveau n'existe pas déjà
    const [existing] = await db.query('SELECT id FROM grades WHERE niveau = ?', [niveau]);
    if (existing.length > 0) {
      return res.status(409).json({ message: `Un grade de niveau ${niveau} existe déjà.` });
    }
    const [result] = await db.query(
      'INSERT INTO grades (nom_grade, niveau, salaire_min, salaire_max) VALUES (?, ?, ?, ?)',
      [nom_grade, niveau, salaire_min, salaire_max]
    );
    res.status(201).json({ id: result.insertId, message: 'Grade créé avec succès.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// PUT /api/grades/:id
exports.update = async (req, res) => {
  try {
    const { nom_grade, niveau, salaire_min, salaire_max } = req.body;
    if (!nom_grade || !niveau || !salaire_min || !salaire_max) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
    }
    if (Number(salaire_min) >= Number(salaire_max)) {
      return res.status(400).json({ message: 'Le salaire min doit être inférieur au salaire max.' });
    }
    // Vérifier unicité du niveau (hors cet ID)
    const [existing] = await db.query('SELECT id FROM grades WHERE niveau = ? AND id != ?', [niveau, req.params.id]);
    if (existing.length > 0) {
      return res.status(409).json({ message: `Un grade de niveau ${niveau} existe déjà.` });
    }
    const [result] = await db.query(
      'UPDATE grades SET nom_grade=?, niveau=?, salaire_min=?, salaire_max=? WHERE id=?',
      [nom_grade, niveau, salaire_min, salaire_max, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Grade introuvable.' });
    res.json({ message: 'Grade mis à jour avec succès.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// DELETE /api/grades/:id
exports.remove = async (req, res) => {
  try {
    // Vérifier si des employés utilisent ce grade
    const [[{ count }]] = await db.query(
      'SELECT COUNT(*) as count FROM employes WHERE grade_id = ? AND actif = TRUE',
      [req.params.id]
    );
    if (count > 0) {
      return res.status(409).json({
        message: `Impossible de supprimer : ${count} employé(s) ont ce grade. Réaffectez-les d'abord.`
      });
    }
    const [result] = await db.query('DELETE FROM grades WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Grade introuvable.' });
    res.json({ message: 'Grade supprimé avec succès.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

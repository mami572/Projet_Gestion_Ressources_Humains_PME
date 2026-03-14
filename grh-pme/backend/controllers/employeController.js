// backend/controllers/employeController.js
const db = require('../config/db');

// GET /api/employes
exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT e.*, d.nom AS departement_nom, g.nom_grade, g.niveau
      FROM employes e
      LEFT JOIN departements d ON e.departement_id = d.id
      LEFT JOIN grades g ON e.grade_id = g.id
      WHERE e.actif = TRUE
      ORDER BY e.nom, e.prenom
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/employes/:id
exports.getById = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT e.*, d.nom AS departement_nom, g.nom_grade, g.niveau, g.salaire_min, g.salaire_max
      FROM employes e
      LEFT JOIN departements d ON e.departement_id = d.id
      LEFT JOIN grades g ON e.grade_id = g.id
      WHERE e.id = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Employé introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/employes
exports.create = async (req, res) => {
  try {
    const { nom, prenom, email, telephone, poste, date_embauche, salaire_base, departement_id, grade_id } = req.body;
    if (!nom || !prenom || !email || !date_embauche || !salaire_base) {
      return res.status(400).json({ message: 'Champs obligatoires manquants.' });
    }
    const [result] = await db.query(
      `INSERT INTO employes (nom, prenom, email, telephone, poste, date_embauche, salaire_base, departement_id, grade_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [nom, prenom, email, telephone, poste, date_embauche, salaire_base, departement_id, grade_id]
    );
    res.status(201).json({ id: result.insertId, message: 'Employé créé avec succès.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
    }
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// PUT /api/employes/:id
exports.update = async (req, res) => {
  try {
    const { nom, prenom, email, telephone, poste, date_embauche, salaire_base, departement_id, grade_id } = req.body;
    const [result] = await db.query(
      `UPDATE employes SET nom=?, prenom=?, email=?, telephone=?, poste=?, date_embauche=?, salaire_base=?, departement_id=?, grade_id=?
       WHERE id = ?`,
      [nom, prenom, email, telephone, poste, date_embauche, salaire_base, departement_id, grade_id, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Employé introuvable.' });
    res.json({ message: 'Employé mis à jour avec succès.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// DELETE /api/employes/:id (soft delete)
exports.remove = async (req, res) => {
  try {
    const [result] = await db.query('UPDATE employes SET actif = FALSE WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Employé introuvable.' });
    res.json({ message: 'Employé supprimé.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/employes/stats
exports.getStats = async (req, res) => {
  try {
    const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM employes WHERE actif = TRUE');
    const [[{ nouveaux }]] = await db.query(
      `SELECT COUNT(*) as nouveaux FROM employes WHERE actif = TRUE AND MONTH(date_embauche) = MONTH(NOW()) AND YEAR(date_embauche) = YEAR(NOW())`
    );
    const [[{ masse_salariale }]] = await db.query('SELECT SUM(salaire_base) as masse_salariale FROM employes WHERE actif = TRUE');
    res.json({ total, nouveaux, masse_salariale });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

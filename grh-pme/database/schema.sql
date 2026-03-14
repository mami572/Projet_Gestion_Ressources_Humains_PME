-- ============================================================
-- GRH PME - Schéma de base de données MySQL
-- ============================================================

CREATE DATABASE IF NOT EXISTS grh_pme CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE grh_pme;

-- Table des utilisateurs (authentification)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'rh', 'employe') DEFAULT 'employe',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table des départements
CREATE TABLE departements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    manager_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des grades
CREATE TABLE grades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom_grade VARCHAR(100) NOT NULL,
    niveau INT NOT NULL CHECK (niveau BETWEEN 1 AND 5),
    salaire_min DECIMAL(10,2) NOT NULL,
    salaire_max DECIMAL(10,2) NOT NULL
);

-- Table des employés
CREATE TABLE employes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    telephone VARCHAR(20),
    poste VARCHAR(100),
    date_embauche DATE NOT NULL,
    salaire_base DECIMAL(10,2) NOT NULL,
    departement_id INT,
    grade_id INT,
    user_id INT,
    avatar_url VARCHAR(255),
    actif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (departement_id) REFERENCES departements(id) ON DELETE SET NULL,
    FOREIGN KEY (grade_id) REFERENCES grades(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Ajout de la clé étrangère manager dans départements
ALTER TABLE departements ADD FOREIGN KEY (manager_id) REFERENCES employes(id) ON DELETE SET NULL;

-- Table des congés
CREATE TABLE conges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employe_id INT NOT NULL,
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    type_conge ENUM('annuel', 'maladie', 'exceptionnel') NOT NULL,
    motif TEXT,
    statut ENUM('en_attente', 'approuve', 'refuse') DEFAULT 'en_attente',
    valide_par INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employe_id) REFERENCES employes(id) ON DELETE CASCADE,
    FOREIGN KEY (valide_par) REFERENCES users(id) ON DELETE SET NULL
);

-- Table de la paie
CREATE TABLE paie (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employe_id INT NOT NULL,
    mois INT NOT NULL CHECK (mois BETWEEN 1 AND 12),
    annee INT NOT NULL,
    salaire_base DECIMAL(10,2) NOT NULL,
    prime DECIMAL(10,2) DEFAULT 0,
    retenue DECIMAL(10,2) DEFAULT 0,
    salaire_net DECIMAL(10,2) GENERATED ALWAYS AS (salaire_base + prime - retenue) STORED,
    statut ENUM('en_attente', 'paye') DEFAULT 'en_attente',
    date_paiement DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_paie (employe_id, mois, annee),
    FOREIGN KEY (employe_id) REFERENCES employes(id) ON DELETE CASCADE
);

-- ============================================================
-- Données de démonstration
-- ============================================================

-- Grades
INSERT INTO grades (nom_grade, niveau, salaire_min, salaire_max) VALUES
('Junior', 1, 25000, 35000),
('Employé', 2, 35000, 50000),
('Senior', 3, 50000, 75000),
('Manager', 4, 75000, 110000),
('Directeur', 5, 110000, 180000);

-- Utilisateurs
INSERT INTO users (nom, email, password, role) VALUES
('Admin Système', 'admin@grh-pme.com', '$2b$10$hashedpassword1', 'admin'),
('Marie Dupont', 'marie.dupont@grh-pme.com', '$2b$10$hashedpassword2', 'rh'),
('Jean Martin', 'jean.martin@grh-pme.com', '$2b$10$hashedpassword3', 'employe'),
('Aicha Diallo', 'aicha.diallo@grh-pme.com', '$2b$10$hashedpassword4', 'employe'),
('Karim Bensali', 'karim.bensali@grh-pme.com', '$2b$10$hashedpassword5', 'employe');

-- Départements
INSERT INTO departements (nom, description) VALUES
('Informatique', 'Développement et infrastructure IT'),
('Finance', 'Comptabilité, budget et trésorerie'),
('Ressources Humaines', 'Recrutement et gestion du personnel'),
('Marketing', 'Communication et stratégie commerciale');

-- Employés (équipe de démonstration)
INSERT INTO employes (nom, prenom, email, telephone, poste, date_embauche, salaire_base, departement_id, grade_id, user_id) VALUES
('Dupont', 'Marie', 'marie.dupont@grh-pme.com', '+33 6 12 34 56 78', 'Responsable RH', '2020-03-15', 65000, 3, 4, 2),
('Martin', 'Jean', 'jean.martin@grh-pme.com', '+33 6 98 76 54 32', 'Développeur Full Stack', '2021-06-01', 55000, 1, 3, 3),
('Diallo', 'Aicha', 'aicha.diallo@grh-pme.com', '+33 6 11 22 33 44', 'Analyste Financier', '2022-01-10', 48000, 2, 2, 4),
('Bensali', 'Karim', 'karim.bensali@grh-pme.com', '+33 6 55 44 33 22', 'Chef de Projet Marketing', '2019-09-20', 72000, 4, 4, 5);

-- Mise à jour des managers
UPDATE departements SET manager_id = 1 WHERE id = 3;
UPDATE departements SET manager_id = 2 WHERE id = 1;

-- ============================================================
-- Promotion 2024 — 20 nouveaux employés
-- ============================================================
INSERT INTO employes (id, nom, prenom, email, date_embauche, salaire_base, departement_id, grade_id) VALUES
(24001, 'Tourad Amar Sidi',               'Oussama',       '24001@grh.local', '2024-01-01', 35000, 1, 2),
(24002, 'Brahim Chade',                   'Fatma',         '24002@grh.local', '2024-01-01', 35000, 1, 2),
(24003, 'Aly El Hadj',                    'Baye',          '24003@grh.local', '2024-01-01', 35000, 1, 2),
(24004, 'Mohamed El Havedh Belkhair',     'Vatimetou',     '24004@grh.local', '2024-01-01', 35000, 1, 2),
(24005, 'Mohamed Mahmoud Mohamed',        'Mohamed',       '24005@grh.local', '2024-01-01', 35000, 1, 2),
(24006, 'Mohamed Ahmed',                  'Savia',         '24006@grh.local', '2024-01-01', 35000, 1, 2),
(24007, 'Mohamed Vadel Mohamed El Hattab','Abdallahi',     '24007@grh.local', '2024-01-01', 35000, 1, 2),
(24008, 'Saadna Sidi Mohamed',            'Sidi Mohamed',  '24008@grh.local', '2024-01-01', 35000, 1, 2),
(24009, 'El Hadj Said Thiam',             'Malick',        '24009@grh.local', '2024-01-01', 35000, 1, 2),
(24010, 'Abderrahmane',                   'Ahmed',         '24010@grh.local', '2024-01-01', 35000, 1, 2),
(24011, 'Baba Cheikh Sidiya',             'Naha',          '24011@grh.local', '2024-01-01', 35000, 1, 2),
(24012, 'Mohamed Samba',                  'Bowba',         '24012@grh.local', '2024-01-01', 35000, 1, 2),
(24013, 'Samouri Habott',                 'Chighali',      '24013@grh.local', '2024-01-01', 35000, 1, 2),
(24014, 'Ahmedou Sid Mhamed',             'Haja',          '24014@grh.local', '2024-01-01', 35000, 1, 2),
(24015, 'Lemin Mohamed Vall Ghali',       'Mohamed',       '24015@grh.local', '2024-01-01', 35000, 1, 2),
(24016, 'Sidi Bouya Brahim',              'El Mokhtar',    '24016@grh.local', '2024-01-01', 35000, 1, 2),
(24017, 'Tah Mohamed Lemine',             'Hindou',        '24017@grh.local', '2024-01-01', 35000, 1, 2),
(24018, 'Mohamed Aly Meiloud',            'Abderrahmane',  '24018@grh.local', '2024-01-01', 35000, 1, 2),
(24019, 'Mohamed Abdallahi Mamoune',      'Vatimetou',     '24019@grh.local', '2024-01-01', 35000, 1, 2),
(24020, 'El Housseinou Sow',              'Oumar',         '24020@grh.local', '2024-01-01', 35000, 1, 2);

-- Congés
INSERT INTO conges (employe_id, date_debut, date_fin, type_conge, motif, statut) VALUES
(2, '2024-12-20', '2024-12-31', 'annuel', 'Vacances de fin d\'année', 'approuve'),
(3, '2024-12-10', '2024-12-12', 'maladie', 'Arrêt maladie', 'approuve'),
(4, '2025-01-15', '2025-01-20', 'annuel', 'Congé personnel', 'en_attente');

-- Paie décembre 2024
INSERT INTO paie (employe_id, mois, annee, salaire_base, prime, retenue, statut) VALUES
(1, 12, 2024, 65000, 5000, 13000, 'paye'),
(2, 12, 2024, 55000, 3000, 11600, 'paye'),
(3, 12, 2024, 48000, 2000, 10000, 'en_attente'),
(4, 12, 2024, 72000, 7000, 15800, 'paye');

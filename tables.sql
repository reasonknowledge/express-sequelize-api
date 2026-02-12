-- Structure de la base de données pour Express + MySQL + Sequelize + JWT API
-- Ce fichier documente la structure SQL des tables créées automatiquement par Sequelize

-- Créer la base de données (à exécuter manuellement avant de lancer l'app)
-- CREATE DATABASE school_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE school_db;

-- ============================================
-- Table : admins
-- Description : Stocke les informations des administrateurs
-- ============================================

CREATE TABLE IF NOT EXISTS `admins` (
  `id` CHAR(36) NOT NULL,                    -- UUID v4 comme clé primaire
  `nom` VARCHAR(255) NOT NULL,               -- Nom de l'administrateur
  `email` VARCHAR(255) NOT NULL,             -- Email unique de l'administrateur
  `pass` VARCHAR(255) NOT NULL,              -- Mot de passe hashé avec bcrypt
  `role` ENUM('admin') NOT NULL DEFAULT 'admin', -- Rôle fixe 'admin'
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),              -- Email doit être unique
  KEY `idx_email` (`email`)                  -- Index pour les recherches par email
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table : students
-- Description : Stocke les informations des étudiants
-- ============================================

CREATE TABLE IF NOT EXISTS `students` (
  `id` CHAR(36) NOT NULL,                    -- UUID v4 comme clé primaire
  `nom` VARCHAR(255) NOT NULL,                 -- Nom de famille
  `prenom` VARCHAR(255) NOT NULL,              -- Prénom
  `email` VARCHAR(255) NOT NULL,               -- Email unique de l'étudiant
  `annee` INT DEFAULT NULL,                    -- Année d'étude (optionnel)
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),                -- Email doit être unique
  KEY `idx_email` (`email`),                   -- Index pour les recherches par email
  KEY `idx_annee` (`annee`)                    -- Index pour les recherches par année
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Notes importantes
-- ============================================

-- 1. Sequelize ORM crée automatiquement ces tables via la méthode sync()
--    Cette méthode est appelée dans app.js au démarrage du serveur

-- 2. Les UUID sont utilisés comme clés primaires au lieu des auto-incréments
--    Cela permet une meilleure distribution et sécurité des IDs

-- 3. Les mots de passe sont stockés hashés avec bcrypt (10 rounds)
--    Le hashage est effectué automatiquement par les hooks Sequelize:
--    - beforeCreate : hash le mot de passe lors de la création
--    - beforeUpdate : hash le mot de passe lors de la mise à jour

-- 4. Les validations Sequelize incluent :
--    - Vérification du format email (isEmail: true)
--    - Conversion automatique en lowercase pour les emails
--    - Trim automatique pour nom, prenom et email
--    - Contrainte d'unicité sur l'email

-- 5. La table admins n'a pas de timestamps (createdAt, updatedAt)
--    car timestamps: false est défini dans adminOptions

-- 6. La table students n'a pas de timestamps non plus
--    car timestamps: false est défini dans studentOptions

-- ============================================
-- Exemples de requêtes utiles
-- ============================================

-- Vérifier tous les admins
-- SELECT id, nom, email, role FROM admins;

-- Vérifier tous les étudiants
-- SELECT id, nom, prenom, email, annee FROM students;

-- Rechercher un admin par email
-- SELECT * FROM admins WHERE email = 'admin@example.com';

-- Compter le nombre d'admins (utilisé pour protectadminsignup)
-- SELECT COUNT(*) as count FROM admins;

-- Rechercher les étudiants par année
-- SELECT * FROM students WHERE annee = 2024;

-- ============================================
-- Suppression des tables (si besoin de recréer)
-- ============================================

-- DROP TABLE IF EXISTS students;
-- DROP TABLE IF EXISTS admins;

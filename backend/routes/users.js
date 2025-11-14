const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Obtenir le profil d'un utilisateur
router.get('/:id', (req, res) => {
  const { id } = req.params;

  db.get(
    'SELECT id, username, email, bio, created_at FROM users WHERE id = ?',
    [id],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      if (!user) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }

      // Obtenir les posts de l'utilisateur
      db.all(
        `SELECT p.*,
                (SELECT COUNT(*) FROM reactions WHERE post_id = p.id) as reaction_count,
                (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
         FROM posts p
         WHERE p.user_id = ?
         ORDER BY p.created_at DESC`,
        [id],
        (err, posts) => {
          if (err) {
            return res.status(500).json({ error: 'Erreur serveur' });
          }

          res.json({
            ...user,
            posts
          });
        }
      );
    }
  );
});

// Mettre à jour le profil
router.put('/profile', authMiddleware, (req, res) => {
  const userId = req.userId;
  const { username, bio } = req.body;

  db.run(
    'UPDATE users SET username = ?, bio = ? WHERE id = ?',
    [username, bio, userId],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      res.json({ message: 'Profil mis à jour' });
    }
  );
});

// Obtenir les statistiques globales
router.get('/stats/global', (req, res) => {
  db.get('SELECT COUNT(*) as total FROM users', [], (err, usersCount) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    db.get('SELECT COUNT(*) as total FROM posts', [], (err, postsCount) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }

      db.get('SELECT COUNT(*) as total FROM comments', [], (err, commentsCount) => {
        if (err) {
          return res.status(500).json({ error: 'Erreur serveur' });
        }

        res.json({
          users: usersCount.total,
          posts: postsCount.total,
          comments: commentsCount.total
        });
      });
    });
  });
});

module.exports = router;

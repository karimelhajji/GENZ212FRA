const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Créer un commentaire
router.post('/', authMiddleware, (req, res) => {
  const { postId, content } = req.body;
  const userId = req.userId;

  if (!postId || !content) {
    return res.status(400).json({ error: 'Post ID et contenu requis' });
  }

  db.run(
    'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
    [postId, userId, content],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }

      res.status(201).json({
        message: 'Commentaire ajouté',
        commentId: this.lastID
      });
    }
  );
});

// Obtenir les commentaires d'un post
router.get('/post/:postId', (req, res) => {
  const { postId } = req.params;

  const query = `
    SELECT c.*, u.username, u.email
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC
  `;

  db.all(query, [postId], (err, comments) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    res.json(comments);
  });
});

// Supprimer un commentaire
router.delete('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  db.get('SELECT user_id FROM comments WHERE id = ?', [id], (err, comment) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    if (!comment) {
      return res.status(404).json({ error: 'Commentaire non trouvé' });
    }
    if (comment.user_id !== userId) {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    db.run('DELETE FROM comments WHERE id = ?', [id], (err) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      res.json({ message: 'Commentaire supprimé' });
    });
  });
});

// Signaler un commentaire
router.post('/:id/report', authMiddleware, (req, res) => {
  const { id } = req.params;
  const userId = req.userId;
  const { reason } = req.body;

  db.run(
    'INSERT INTO reports (comment_id, user_id, reason) VALUES (?, ?, ?)',
    [id, userId, reason],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      res.json({ message: 'Signalement enregistré' });
    }
  );
});

module.exports = router;

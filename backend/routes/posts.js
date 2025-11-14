const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// Configuration upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'backend/uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi|mp3|wav|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Type de fichier non autorisé'));
  }
});

// Créer un post
router.post('/', authMiddleware, upload.single('media'), (req, res) => {
  try {
    const { title, content, type, category, location, hashtags } = req.body;
    const userId = req.userId;

    if (!content) {
      return res.status(400).json({ error: 'Le contenu est requis' });
    }

    let mediaType = null;
    let mediaUrl = null;

    if (req.file) {
      mediaUrl = `/uploads/${req.file.filename}`;
      if (req.file.mimetype.startsWith('image/')) mediaType = 'image';
      else if (req.file.mimetype.startsWith('video/')) mediaType = 'video';
      else if (req.file.mimetype.startsWith('audio/')) mediaType = 'audio';
      else mediaType = 'document';
    }

    db.run(
      `INSERT INTO posts (user_id, title, content, type, category, location, hashtags, media_type, media_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, title, content, type || 'temoignage', category, location, hashtags, mediaType, mediaUrl],
      function(err) {
        if (err) {
          console.error(err);
          return res.status(500).json({ error: 'Erreur lors de la création du post' });
        }

        res.status(201).json({
          message: 'Post créé avec succès',
          postId: this.lastID
        });
      }
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Obtenir tous les posts (feed)
router.get('/', (req, res) => {
  const { sort, category, search, limit = 50, offset = 0 } = req.query;

  let query = `
    SELECT p.*, u.username, u.email,
           (SELECT COUNT(*) FROM reactions WHERE post_id = p.id) as reaction_count,
           (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
    FROM posts p
    JOIN users u ON p.user_id = u.id
    WHERE 1=1
  `;

  const params = [];

  if (category) {
    query += ' AND p.category = ?';
    params.push(category);
  }

  if (search) {
    query += ' AND (p.title LIKE ? OR p.content LIKE ? OR p.hashtags LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  if (sort === 'popular') {
    query += ' ORDER BY reaction_count DESC, p.created_at DESC';
  } else {
    query += ' ORDER BY p.created_at DESC';
  }

  query += ' LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, posts) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    res.json(posts);
  });
});

// Obtenir un post spécifique
router.get('/:id', (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT p.*, u.username, u.email,
           (SELECT COUNT(*) FROM reactions WHERE post_id = p.id) as reaction_count,
           (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
    FROM posts p
    JOIN users u ON p.user_id = u.id
    WHERE p.id = ?
  `;

  db.get(query, [id], (err, post) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    if (!post) {
      return res.status(404).json({ error: 'Post non trouvé' });
    }

    // Incrémenter les vues
    db.run('UPDATE posts SET views = views + 1 WHERE id = ?', [id]);

    res.json(post);
  });
});

// Supprimer un post (uniquement son auteur)
router.delete('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  db.get('SELECT user_id FROM posts WHERE id = ?', [id], (err, post) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    if (!post) {
      return res.status(404).json({ error: 'Post non trouvé' });
    }
    if (post.user_id !== userId) {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    db.run('DELETE FROM posts WHERE id = ?', [id], (err) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      res.json({ message: 'Post supprimé' });
    });
  });
});

// Réagir à un post
router.post('/:id/react', authMiddleware, (req, res) => {
  const { id } = req.params;
  const userId = req.userId;
  const { type = 'like' } = req.body;

  // Vérifier si déjà réagi
  db.get(
    'SELECT id FROM reactions WHERE post_id = ? AND user_id = ?',
    [id, userId],
    (err, existing) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }

      if (existing) {
        // Retirer la réaction
        db.run('DELETE FROM reactions WHERE post_id = ? AND user_id = ?', [id, userId], (err) => {
          if (err) {
            return res.status(500).json({ error: 'Erreur serveur' });
          }
          res.json({ message: 'Réaction retirée' });
        });
      } else {
        // Ajouter la réaction
        db.run(
          'INSERT INTO reactions (post_id, user_id, type) VALUES (?, ?, ?)',
          [id, userId, type],
          (err) => {
            if (err) {
              return res.status(500).json({ error: 'Erreur serveur' });
            }
            res.json({ message: 'Réaction ajoutée' });
          }
        );
      }
    }
  );
});

// Signaler un post
router.post('/:id/report', authMiddleware, (req, res) => {
  const { id } = req.params;
  const userId = req.userId;
  const { reason } = req.body;

  db.run(
    'INSERT INTO reports (post_id, user_id, reason) VALUES (?, ?, ?)',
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

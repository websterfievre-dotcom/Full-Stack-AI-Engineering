BEGIN;
INSERT INTO authors (name, email, bio) VALUES
  ('Ana García', 'ana@example.com', 'Desarrolladora full-stack apasionada por Node.js'),
  ('Carlos Ruiz', 'carlos@example.com', 'Escritor técnico especializado en bases de datos'),
  ('María López', 'maria@example.com', 'Ingeniera de software con foco en APIs REST')
ON CONFLICT (email) DO NOTHING;

INSERT INTO posts (title, content, author_id, published)
SELECT sample.title, sample.content, a.id, sample.published
FROM (VALUES
  ('Introducción a Node.js', 'Node.js es un runtime de JavaScript...', 'ana@example.com', true),
  ('PostgreSQL vs MySQL', 'Ambas bases de datos tienen ventajas...', 'carlos@example.com', true),
  ('APIs RESTful', 'REST es un estilo arquitectónico...', 'ana@example.com', true),
  ('Manejo de errores en Express', 'El manejo apropiado de errores...', 'maria@example.com', false),
  ('Async/Await explicado', 'Las promesas simplifican el código asíncrono...', 'ana@example.com', false)
) AS sample(title, content, email, published)
JOIN authors a ON a.email = sample.email
WHERE NOT EXISTS (SELECT 1 FROM posts p WHERE p.title = sample.title AND p.author_id = a.id);
COMMIT;

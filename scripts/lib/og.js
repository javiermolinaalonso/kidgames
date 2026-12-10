// Imágenes para compartir (Open Graph, 1200×630) de cada ficha de juego y de cada página de curso.
// Las dibuja scripts/og.js con Chrome y se guardan en img/og/<curso>/<juego>.png (o index.png).
// scripts/og.json guarda la huella de lo que se dibujó: si cambia el título, el curso, el emoji…
// la imagen queda desactualizada y `npm run build -- --check` (npm test) avisa: ejecuta `npm run og`.
const crypto = require('crypto');

const VERSION = 1;   // súbelo al cambiar el diseño de la plantilla para redibujarlas todas
const STATE = 'scripts/og.json';

function ogSpecs({ courses, areas, games, paths }) {
  const specs = [];
  const label = c => (c.stage === 'Infantil' ? `Infantil ${c.name}` : c.name);
  for (const course of Object.values(courses)) {
    const list = Object.values(games).filter(g => g.courses.includes(course.id));
    if (!list.length) continue;
    const dir = paths.course(course);   // cursos/<slug>/
    specs.push({
      page: dir, out: `img/og/${course.slug}/index.png`, kind: 'course',
      emoji: course.emoji, title: `Juegos para ${label(course)}`,
      subtitle: `${list.length} juegos educativos gratis, curso a curso`,
      badge: `${course.stage} · ${course.age}`, color: course.color, soft: course.soft,
      chips: [...new Set(list.map(g => g.area))].slice(0, 6).map(a => areas[a].emoji)
    });
    for (const game of list) {
      const area = areas[game.area];
      specs.push({
        page: paths.game(game.id, course.id), out: `img/og/${course.slug}/${game.id}.png`, kind: 'game',
        emoji: game.emoji, title: game.title, subtitle: game.subtitle,
        badge: label(course), area: area.name, areaEmoji: area.emoji,
        color: area.color, soft: area.soft, courseColor: course.color
      });
    }
  }
  return specs;
}

const hashOf = spec => crypto.createHash('sha1').update(JSON.stringify({ VERSION, ...spec })).digest('hex').slice(0, 12);

module.exports = { ogSpecs, hashOf, STATE };

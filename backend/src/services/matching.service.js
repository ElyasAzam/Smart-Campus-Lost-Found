const prisma = require('../config/db');

// Explainable local matching: category, title/description keywords and location.
const words = (text) => new Set(String(text || '').toLowerCase()
  .replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2));

exports.findMatches = async (itemId, userId) => {
  const target = await prisma.item.findUnique({ where: { id: Number(itemId) } });
  if (!target) {
    const err = new Error('Item not found.'); err.statusCode = 404; throw err;
  }
  const candidates = await prisma.item.findMany({
    where: { id: { not: target.id }, status: { in: ['LOST', 'FOUND'] } },
    include: { owner: { select: { id: true, name: true, email: true, phone: true } } },
    take: 100
  });
  const targetWords = words(`${target.title} ${target.description}`);
  const matches = candidates.map(item => {
    const candidateWords = words(`${item.title} ${item.description}`);
    const intersection = [...targetWords].filter(w => candidateWords.has(w)).length;
    const union = new Set([...targetWords, ...candidateWords]).size || 1;
    let score = (intersection / union) * 55;
    if (target.category.toLowerCase() === item.category.toLowerCase()) score += 25;
    if (target.location.toLowerCase().includes(item.location.toLowerCase()) ||
        item.location.toLowerCase().includes(target.location.toLowerCase())) score += 15;
    if (target.status !== item.status) score += 5;
    return { ...item, matchScore: Math.min(99, Math.round(score)) };
  }).filter(item => item.matchScore >= 15)
    .sort((a, b) => b.matchScore - a.matchScore).slice(0, 5);
  return { matches, note: 'AI-style matching demo: a transparent similarity score using category, keywords and location. It does not use a trained AI model.' };
};

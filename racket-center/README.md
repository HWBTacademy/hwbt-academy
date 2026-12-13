# Le Court Vivant

Dans `court.mjs`, l’objet `COURT_MODELS` est la source commune du terrain, des fiches et du Finder. Modifier `notes` (ordre : volée, bandeja, défense/vitre, smash), `badge` ou `coach` dans la ligne du modèle. La grille accepte 1 = moins adapté, 2 = bien et 3 = top. Ne pas traiter les notes comme des mesures fabricant. Les données commerciales du catalogue ne sont pas affichées sur le terrain.

- Les positions et trajectoires sont des repères éditoriaux, pas des zones réglementaires ni une simulation physique.
- « Ton terrain » transforme une priorité déclarée dans le Finder en zones à essayer. Le questionnaire ne mesure pas de faiblesses.
- Three.js (cdnjs, version 0.160.0) est chargé quand le terrain approche de la fenêtre. En cas d’échec CDN/WebGL, la heatmap et le duel restent utilisables en SVG. Mouvement réduit : pas de trajectoires, transitions désactivées. Sur mobile, deux trajectoires maximum ; le rendu abaisse sa résolution et réduit les points des traînées si les frames ralentissent.
- Le bouton d’essai ouvre un brouillon WhatsApp avec exactement la sélection du court. Il n’envoie rien.

import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

import { generateRecipe } from './ai.js';
import { getFavorites, addFavorite, deleteFavorite } from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON body parsing
app.use(cors());
app.use(express.json());

// Serve frontend static files
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

/**
 * Route: Generate a recipe based on ingredients, dietary preferences, and cuisine
 */
app.post('/api/recipes/generate', async (req, res) => {
  const { ingredients, dietaryPreference, cuisine } = req.body;

  if (!ingredients || (typeof ingredients === 'string' && !ingredients.trim())) {
    return res.status(400).json({ error: 'At least one ingredient is required.' });
  }

  try {
    const recipe = await generateRecipe(ingredients, dietaryPreference, cuisine);
    res.json(recipe);
  } catch (error) {
    console.error('Failed to generate recipe:', error);
    res.status(500).json({ error: 'Failed to generate recipe. Please try again.' });
  }
});

/**
 * Route: Retrieve all saved favorites
 */
app.get('/api/favorites', (req, res) => {
  try {
    const favorites = getFavorites();
    res.json(favorites);
  } catch (error) {
    console.error('Failed to fetch favorites:', error);
    res.status(500).json({ error: 'Failed to retrieve favorite recipes.' });
  }
});

/**
 * Route: Save a recipe to favorites
 */
app.post('/api/favorites', (req, res) => {
  const { recipeName, ingredients, instructions, cookingTime, dietaryPreference, cuisine } = req.body;

  if (!recipeName || !ingredients || !instructions || !cookingTime) {
    return res.status(400).json({ error: 'Missing required recipe fields.' });
  }

  try {
    const saved = addFavorite({
      recipeName,
      ingredients,
      instructions,
      cookingTime,
      dietaryPreference: dietaryPreference || 'Any',
      cuisine: cuisine || 'Any'
    });
    res.status(201).json(saved);
  } catch (error) {
    console.error('Failed to save favorite:', error);
    res.status(500).json({ error: 'Failed to save recipe to favorites.' });
  }
});

/**
 * Route: Remove a recipe from favorites
 */
app.delete('/api/favorites/:id', (req, res) => {
  const { id } = req.params;
  const numId = parseInt(id, 10);

  if (isNaN(numId)) {
    return res.status(400).json({ error: 'Invalid recipe ID.' });
  }

  try {
    const deleted = deleteFavorite(numId);
    if (deleted) {
      res.json({ message: 'Recipe successfully removed from favorites.' });
    } else {
      res.status(404).json({ error: 'Recipe not found in favorites.' });
    }
  } catch (error) {
    console.error('Failed to delete favorite:', error);
    res.status(500).json({ error: 'Failed to delete favorite recipe.' });
  }
});

// Fallback to serve index.html for SPA router (optional, but good practice)
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`  AI Recipe Generator Server running on port ${PORT}`);
  console.log(`  Local URL: http://localhost:${PORT}`);
  console.log(`===================================================`);
});

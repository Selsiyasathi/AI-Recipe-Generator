import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'recipes.db');

// Initialize synchronous SQLite database
const db = new DatabaseSync(dbPath);

// Create favorites table if not exists
db.exec(`
  CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_name TEXT NOT NULL,
    ingredients TEXT NOT NULL,       -- JSON stringified array of ingredients
    instructions TEXT NOT NULL,      -- JSON stringified array of steps
    cooking_time TEXT NOT NULL,      -- e.g., "25 minutes"
    dietary_preference TEXT NOT NULL,-- Vegetarian, Vegan, Non-Vegetarian
    cuisine TEXT NOT NULL,           -- e.g., Indian, Chinese, Italian, etc.
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

/**
 * Get all favorite recipes, ordered by newest first
 */
export function getFavorites() {
  const stmt = db.prepare('SELECT * FROM favorites ORDER BY created_at DESC');
  const rows = stmt.all();
  return rows.map(row => ({
    ...row,
    ingredients: JSON.parse(row.ingredients),
    instructions: JSON.parse(row.instructions)
  }));
}

/**
 * Save a recipe to favorites
 */
export function addFavorite(recipe) {
  const { recipeName, ingredients, instructions, cookingTime, dietaryPreference, cuisine } = recipe;
  
  const stmt = db.prepare(`
    INSERT INTO favorites (recipe_name, ingredients, instructions, cooking_time, dietary_preference, cuisine)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    recipeName,
    JSON.stringify(ingredients),
    JSON.stringify(instructions),
    cookingTime,
    dietaryPreference,
    cuisine
  );

  // Retrieve the last inserted row ID using SQLite's last_insert_rowid()
  const lastIdStmt = db.prepare('SELECT last_insert_rowid() as id');
  const lastId = lastIdStmt.get().id;

  return {
    id: lastId,
    recipeName,
    ingredients,
    instructions,
    cookingTime,
    dietaryPreference,
    cuisine
  };
}

/**
 * Delete a favorite recipe by ID
 */
export function deleteFavorite(id) {
  const stmt = db.prepare('DELETE FROM favorites WHERE id = ?');
  const result = stmt.run(id);
  // On node:sqlite, run() returns an object, we can verify changes
  return result.changes > 0;
}

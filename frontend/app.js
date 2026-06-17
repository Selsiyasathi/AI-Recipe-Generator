// Application State
let activeIngredients = [];
let favorites = [];
let currentRecipe = null; // Store the currently displayed recipe details

// DOM Elements
const form = document.getElementById('recipeForm');
const ingredientInput = document.getElementById('ingredientInput');
const tagsInputContainer = document.getElementById('tagsInputContainer');
const validationMessage = document.getElementById('validationMessage');
const btnGenerate = document.getElementById('btnGenerate');
const btnSpinner = btnGenerate.querySelector('.btn-spinner');

const emptyState = document.getElementById('emptyState');
const recipeSkeleton = document.getElementById('recipeSkeleton');
const recipeCard = document.getElementById('recipeCard');

const recipeTitle = document.getElementById('recipeTitle');
const recipeDietBadge = document.getElementById('recipeDietBadge');
const recipeCuisineBadge = document.getElementById('recipeCuisineBadge');
const recipeTimeText = document.getElementById('recipeTimeText');
const recipeIngredientsList = document.getElementById('recipeIngredientsList');
const recipeInstructionsList = document.getElementById('recipeInstructionsList');

const btnSaveFavorite = document.getElementById('btnSaveFavorite');
const btnDownloadPDF = document.getElementById('btnDownloadPDF');
const btnShareRecipe = document.getElementById('btnShareRecipe');

const btnToggleFavorites = document.getElementById('btnToggleFavorites');
const btnCloseDrawer = document.getElementById('btnCloseDrawer');
const favoritesDrawer = document.getElementById('favoritesDrawer');
const drawerOverlay = document.getElementById('drawerOverlay');
const favoritesList = document.getElementById('favoritesList');
const favoritesEmptyState = document.getElementById('favoritesEmptyState');
const favCountSpan = document.getElementById('favCount');

const btnAbout = document.getElementById('btnAbout');
const btnCloseAbout = document.getElementById('btnCloseAbout');
const aboutModal = document.getElementById('aboutModal');

// API Base URL (Assumed local since backend serves frontend)
const API_BASE = '';

// ==========================================
// 1. Initial Load & Setup
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
  fetchFavorites();
  setupEventListeners();
});

function setupEventListeners() {
  // Tags Input Event Handlers
  ingredientInput.addEventListener('keydown', handleTagInput);
  tagsInputContainer.addEventListener('click', () => ingredientInput.focus());

  // Form Submission
  form.addEventListener('submit', handleFormSubmit);

  // About Modal
  btnAbout.addEventListener('click', () => aboutModal.showModal());
  btnCloseAbout.addEventListener('click', () => aboutModal.close());
  aboutModal.addEventListener('click', (e) => {
    // Close modal if backdrop is clicked
    if (e.target === aboutModal) aboutModal.close();
  });

  // Drawer Controls
  btnToggleFavorites.addEventListener('click', openDrawer);
  btnCloseDrawer.addEventListener('click', closeDrawer);
  drawerOverlay.addEventListener('click', closeDrawer);

  // Recipe Actions
  btnSaveFavorite.addEventListener('click', handleSaveFavorite);
  btnDownloadPDF.addEventListener('click', handleDownloadPDF);
  btnShareRecipe.addEventListener('click', handleShareRecipe);
}

// ==========================================
// 2. Interactive Ingredient Tag Operations
// ==========================================
function handleTagInput(e) {
  const value = ingredientInput.value.trim();
  
  // Create tag on pressing Enter or Comma
  if ((e.key === 'Enter' || e.key === ',') && value) {
    e.preventDefault();
    
    // Check for duplicate tags
    if (!activeIngredients.includes(value.toLowerCase())) {
      addIngredientTag(value);
    }
    
    ingredientInput.value = '';
    validationMessage.classList.add('hidden');
  } 
  // Backspace deletes the last tag if input is empty
  else if (e.key === 'Backspace' && !value && activeIngredients.length > 0) {
    removeLastTag();
  }
}

function addIngredientTag(text) {
  const cleanText = text.replace(/,/g, '').trim();
  if (!cleanText) return;

  activeIngredients.push(cleanText.toLowerCase());
  
  const tagEl = document.createElement('span');
  tagEl.className = 'tag-badge';
  tagEl.innerHTML = `${cleanText} <i class="fa-solid fa-xmark" onclick="removeIngredientTag('${cleanText.toLowerCase()}', this)"></i>`;
  
  // Insert before the input field
  tagsInputContainer.insertBefore(tagEl, ingredientInput);
}

// Global scope helper for tag deletion
window.removeIngredientTag = function(text, iconEl) {
  activeIngredients = activeIngredients.filter(ing => ing !== text);
  const tagEl = iconEl.parentElement;
  tagEl.remove();
};

function removeLastTag() {
  const tags = tagsInputContainer.querySelectorAll('.tag-badge');
  if (tags.length > 0) {
    const lastTag = tags[tags.length - 1];
    const text = activeIngredients[activeIngredients.length - 1];
    activeIngredients.pop();
    lastTag.remove();
  }
}

// ==========================================
// 3. API Requests & Recipe Generation
// ==========================================
async function handleFormSubmit(e) {
  e.preventDefault();

  // Basic Validation
  if (activeIngredients.length === 0) {
    validationMessage.classList.remove('hidden');
    return;
  }
  validationMessage.classList.add('hidden');

  // Prepare loading states
  emptyState.classList.add('hidden');
  recipeCard.classList.add('hidden');
  recipeSkeleton.classList.remove('hidden');
  
  btnGenerate.disabled = true;
  btnSpinner.classList.remove('hidden');

  const dietaryPreference = document.getElementById('dietarySelect').value;
  const cuisine = document.getElementById('cuisineSelect').value;

  try {
    const response = await fetch(`${API_BASE}/api/recipes/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ingredients: activeIngredients,
        dietaryPreference,
        cuisine
      })
    });

    if (!response.ok) {
      throw new Error('Server responded with an error code.');
    }

    const recipe = await response.json();
    
    // Store values as current context
    currentRecipe = {
      ...recipe,
      dietaryPreference,
      cuisine
    };

    displayRecipe(currentRecipe);

  } catch (error) {
    console.error('Generation Error:', error);
    alert('Failed to generate recipe. Please try again later.');
    
    // Revert state
    recipeSkeleton.classList.add('hidden');
    if (!currentRecipe) {
      emptyState.classList.remove('hidden');
    } else {
      recipeCard.classList.remove('hidden');
    }
  } finally {
    btnGenerate.disabled = false;
    btnSpinner.classList.add('hidden');
  }
}

function displayRecipe(recipe) {
  // Populate Title, Time, Badges
  recipeTitle.textContent = recipe.recipeName;
  recipeTimeText.textContent = recipe.cookingTime;

  // Setup Dietary Badge
  recipeDietBadge.textContent = recipe.dietaryPreference;
  recipeDietBadge.className = 'badge badge-diet'; // reset
  if (recipe.dietaryPreference === 'Vegan') {
    recipeDietBadge.classList.add('vegan');
  } else if (recipe.dietaryPreference === 'Non-Vegetarian') {
    recipeDietBadge.classList.add('non-vegetarian');
  }

  // Setup Cuisine Badge
  recipeCuisineBadge.textContent = `${recipe.cuisine} Cuisine`;

  // Render Ingredients Checklist
  recipeIngredientsList.innerHTML = '';
  recipe.ingredients.forEach((ing, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <input type="checkbox" id="ing-${index}">
      <label for="ing-${index}">${ing}</label>
    `;
    // Add checkoff click effect
    li.addEventListener('click', (e) => {
      if (e.target.tagName !== 'INPUT') {
        const checkbox = li.querySelector('input');
        checkbox.checked = !checkbox.checked;
      }
      li.classList.toggle('checked', li.querySelector('input').checked);
    });
    recipeIngredientsList.appendChild(li);
  });

  // Render Cooking Instructions
  recipeInstructionsList.innerHTML = '';
  recipe.instructions.forEach(step => {
    const li = document.createElement('li');
    li.textContent = step;
    recipeInstructionsList.appendChild(li);
  });

  // Check favorite state
  updateFavoriteButtonState();

  // Reveal Recipe Card
  recipeSkeleton.classList.add('hidden');
  recipeCard.classList.remove('hidden');
  recipeCard.scrollIntoView({ behavior: 'smooth' });
}

// ==========================================
// 4. Favorites Logic & Sync
// ==========================================
async function fetchFavorites() {
  try {
    const res = await fetch(`${API_BASE}/api/favorites`);
    if (res.ok) {
      favorites = await res.ok ? await res.json() : [];
      updateFavoritesUI();
    }
  } catch (error) {
    console.error('Failed to load favorites:', error);
  }
}

function updateFavoritesUI() {
  // Update Favorite Counter
  favCountSpan.textContent = favorites.length;

  if (favorites.length === 0) {
    favoritesEmptyState.classList.remove('hidden');
    favoritesList.innerHTML = '';
    return;
  }

  favoritesEmptyState.classList.add('hidden');
  favoritesList.innerHTML = '';

  favorites.forEach(fav => {
    const li = document.createElement('li');
    li.className = 'favorite-item-card';
    
    // Render brief metadata
    li.innerHTML = `
      <div class="favorite-title-row">
        <h4>${fav.recipeName}</h4>
        <button class="btn-delete-fav" onclick="handleDeleteFavorite(${fav.id}, event)" title="Delete Favorite">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
      <div class="favorite-meta-row">
        <span class="badge badge-diet ${fav.dietaryPreference.toLowerCase() === 'vegan' ? 'vegan' : fav.dietaryPreference.toLowerCase() === 'non-vegetarian' ? 'non-vegetarian' : ''}">${fav.dietaryPreference}</span>
        <span class="badge badge-cuisine">${fav.cuisine}</span>
        <span class="badge badge-time"><i class="fa-regular fa-clock"></i> ${fav.cookingTime}</span>
      </div>
    `;

    // Click on item loads it in main card
    li.addEventListener('click', () => {
      currentRecipe = {
        recipeName: fav.recipeName,
        ingredients: fav.ingredients,
        instructions: fav.instructions,
        cookingTime: fav.cookingTime,
        dietaryPreference: fav.dietaryPreference,
        cuisine: fav.cuisine,
        id: fav.id
      };
      displayRecipe(currentRecipe);
      closeDrawer();
    });

    favoritesList.appendChild(li);
  });
}

async function handleSaveFavorite() {
  if (!currentRecipe) return;

  const isSaved = favorites.find(fav => fav.recipeName === currentRecipe.recipeName);

  if (isSaved) {
    // Unsave (Remove from Database)
    await deleteFavoriteItem(isSaved.id);
  } else {
    // Save (Add to Database)
    try {
      const res = await fetch(`${API_BASE}/api/favorites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(currentRecipe)
      });

      if (res.ok) {
        const savedItem = await res.json();
        favorites.unshift(savedItem);
        currentRecipe.id = savedItem.id; // Map back DB id to local displayed item
        
        updateFavoritesUI();
        updateFavoriteButtonState();
        triggerConfetti();
      }
    } catch (error) {
      console.error('Error saving favorite:', error);
      alert('Failed to save to favorites.');
    }
  }
}

window.handleDeleteFavorite = async function(id, event) {
  event.stopPropagation(); // Avoid loading the card when deleting
  if (confirm('Are you sure you want to remove this recipe from favorites?')) {
    await deleteFavoriteItem(id);
  }
};

async function deleteFavoriteItem(id) {
  try {
    const res = await fetch(`${API_BASE}/api/favorites/${id}`, {
      method: 'DELETE'
    });

    if (res.ok) {
      favorites = favorites.filter(fav => fav.id !== id);
      
      // If current recipe shown is the one deleted, remove the active heart state
      if (currentRecipe && currentRecipe.id === id) {
        delete currentRecipe.id;
      }
      
      updateFavoritesUI();
      updateFavoriteButtonState();
    }
  } catch (error) {
    console.error('Error deleting favorite:', error);
  }
}

function updateFavoriteButtonState() {
  if (!currentRecipe) return;

  const isSaved = favorites.find(fav => fav.recipeName === currentRecipe.recipeName);
  const heartIcon = btnSaveFavorite.querySelector('i');
  const span = btnSaveFavorite.querySelector('span');

  if (isSaved) {
    btnSaveFavorite.classList.add('active');
    heartIcon.className = 'fa-solid fa-heart icon-heart';
    span.textContent = 'Saved!';
    // Track ID on the active recipe card so we can unsave
    currentRecipe.id = isSaved.id;
  } else {
    btnSaveFavorite.classList.remove('active');
    heartIcon.className = 'fa-regular fa-heart icon-heart';
    span.textContent = 'Save Favorite';
  }
}

// Celebratory saving animation
function triggerConfetti() {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#ff5e0e', '#3b82f6', '#10b981', '#f59e0b']
    });
  }
}

// ==========================================
// 5. PDF & Share Actions
// ==========================================
function handleDownloadPDF() {
  if (!currentRecipe) return;

  const element = document.getElementById('pdfPrintArea');
  
  // Style config for a beautiful, standard PDF print
  const opt = {
    margin:       [0.5, 0.5, 0.5, 0.5],
    filename:     `${currentRecipe.recipeName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_recipe.pdf`,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
    jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
  };

  // Temporarily add print-specific styles class to make PDF look perfectly clean
  document.body.classList.add('pdf-rendering');
  
  html2pdf().set(opt).from(element).save().then(() => {
    document.body.classList.remove('pdf-rendering');
  });
}

function handleShareRecipe() {
  if (!currentRecipe) return;

  const shareText = `🍳 Recipe: ${currentRecipe.recipeName}\n` +
    `⏱️ Cooking Time: ${currentRecipe.cookingTime}\n` +
    `🥗 Diet: ${currentRecipe.dietaryPreference} | Cuisine: ${currentRecipe.cuisine}\n\n` +
    `🛒 Ingredients:\n${currentRecipe.ingredients.map(i => `• ${i}`).join('\n')}\n\n` +
    `📖 Preparation:\n${currentRecipe.instructions.map((step, idx) => `${idx + 1}. ${step}`).join('\n')}\n\n` +
    `Generated via BiteCraft AI.`;

  // Native share if supported (mobile)
  if (navigator.share) {
    navigator.share({
      title: `BiteCraft Recipe: ${currentRecipe.recipeName}`,
      text: shareText
    }).catch(err => console.log('Share canceled:', err));
  } else {
    // Desktop fallback: copy to clipboard
    navigator.clipboard.writeText(shareText)
      .then(() => {
        const originalText = btnShareRecipe.innerHTML;
        btnShareRecipe.innerHTML = `<i class="fa-solid fa-check text-green"></i> <span>Copied!</span>`;
        setTimeout(() => {
          btnShareRecipe.innerHTML = originalText;
        }, 2000);
      })
      .catch(err => {
        console.error('Could not copy recipe:', err);
        alert('Could not copy recipe text.');
      });
  }
}

// ==========================================
// 6. Drawer Toggle Handlers
// ==========================================
function openDrawer() {
  favoritesDrawer.classList.add('open');
  drawerOverlay.classList.add('active');
  document.body.style.overflow = 'hidden'; // Disable page scrolling
}

function closeDrawer() {
  favoritesDrawer.classList.remove('open');
  drawerOverlay.classList.remove('active');
  document.body.style.overflow = ''; // Re-enable page scrolling
}

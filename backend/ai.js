import dotenv from 'dotenv';
dotenv.config();

// Standard built-in Node fetch is available in Node 18+ (Node 22.12.0)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// List of mock recipes for fallback matching
const MOCK_RECIPES = [
  {
    keywords: ['rice', 'tomato', 'onion'],
    recipeName: 'Spicy Tomato Rice (Thakkali Sadam)',
    ingredients: [
      '1 cup Basmati or Raw Rice',
      '2 large Tomatoes, finely chopped',
      '1 medium Onion, sliced',
      '2 Green Chillies, slit length-wise',
      '1 tsp Ginger-Garlic paste',
      '1/2 tsp Mustard seeds',
      '1/2 tsp Turmeric powder',
      '1 tsp Chilli powder',
      '2 tbsp Cooking Oil',
      'Fresh Coriander leaves for garnish',
      'Salt to taste'
    ],
    instructions: [
      'Wash the rice and cook it in a pressure cooker or pot. Spread it on a plate to cool.',
      'Heat oil in a pan, add mustard seeds, and let them splutter.',
      'Add the sliced onions and green chillies. Sauté until onions turn translucent.',
      'Stir in ginger-garlic paste and sauté for another minute until the raw smell goes away.',
      'Add the chopped tomatoes, turmeric, chilli powder, and salt. Cook until tomatoes turn mushy and oil starts to separate.',
      'Gently fold in the cooked rice, mixing well to ensure it is evenly coated with the tomato masala.',
      'Cover and simmer on low heat for 3-4 minutes.',
      'Garnish with fresh coriander leaves and serve hot with raita or papad.'
    ],
    cookingTime: '25 minutes',
    dietaryPreference: 'Vegan',
    cuisine: 'Indian'
  },
  {
    keywords: ['pasta', 'garlic', 'tomato'],
    recipeName: 'Garlic Tomato Basil Pasta',
    ingredients: [
      '200g Pasta (Penne or Spaghetti)',
      '3 cloves Garlic, thinly sliced',
      '2 cups Cherry Tomatoes, halved',
      '2 tbsp Olive Oil',
      '1/2 cup Fresh Basil leaves',
      '1/4 tsp Red Pepper flakes',
      'Salt and Black Pepper to taste',
      'Grated Parmesan cheese (optional, omit for Vegan)'
    ],
    instructions: [
      'Bring a large pot of salted water to a boil. Cook pasta according to package instructions until al dente. Reserve 1/4 cup of pasta water, then drain.',
      'Meanwhile, heat olive oil in a large skillet over medium-low heat. Add the sliced garlic and red pepper flakes. Sauté for about 1-2 minutes until garlic is fragrant but not browned.',
      'Add cherry tomatoes to the skillet. Cook, stirring occasionally, for 5-6 minutes until the tomatoes soften and begin to burst.',
      'Season the tomato mixture with salt and pepper.',
      'Add the cooked pasta and reserved pasta water to the skillet. Toss everything together over medium heat for 1-2 minutes until a glossy sauce forms.',
      'Tear basil leaves and toss them into the pasta just before serving.',
      'Garnish with grated Parmesan cheese if desired.'
    ],
    cookingTime: '20 minutes',
    dietaryPreference: 'Vegetarian',
    cuisine: 'Italian'
  },
  {
    keywords: ['chicken', 'onion', 'garlic', 'masala'],
    recipeName: 'Easy Chicken Masala Curry',
    ingredients: [
      '500g Chicken pieces, cleaned',
      '2 medium Onions, finely chopped',
      '1 tbsp Ginger-Garlic paste',
      '2 Tomatoes, pureed',
      '2 tbsp Vegetable Oil',
      '1 tsp Garam Masala',
      '1 tsp Coriander powder',
      '1/2 tsp Turmeric powder',
      '1 tsp Red Chilli powder',
      'Water as needed',
      'Fresh Coriander leaves for garnish'
    ],
    instructions: [
      'Heat oil in a heavy-bottomed pan. Add the chopped onions and fry until golden brown.',
      'Add the ginger-garlic paste and sauté for a minute.',
      'Add the pureed tomatoes and cook until the oil starts separating from the sides of the pan.',
      'Add turmeric, red chilli powder, coriander powder, and salt. Stir well to form a thick spice paste.',
      'Add chicken pieces to the pan and toss them in the spice paste. Cook on high heat for 3-4 minutes until chicken is seared.',
      'Pour in 1 cup of water, cover the pan, and simmer on medium-low heat for 15-20 minutes or until chicken is tender and cooked through.',
      'Sprinkle garam masala and garnish with fresh coriander.',
      'Serve hot with rice or flatbreads.'
    ],
    cookingTime: '35 minutes',
    dietaryPreference: 'Non-Vegetarian',
    cuisine: 'Indian'
  },
  {
    keywords: ['potato', 'garlic', 'onion'],
    recipeName: 'Crispy Garlic Herb Potatoes',
    ingredients: [
      '4 large Potatoes, cubed',
      '4 cloves Garlic, minced',
      '3 tbsp Olive Oil',
      '1 tsp Dried Oregano or Thyme',
      '1/2 tsp Paprika',
      'Salt and Black Pepper to taste',
      'Fresh Parsley, chopped'
    ],
    instructions: [
      'Preheat oven to 200°C (400°F). Line a baking sheet with parchment paper.',
      'In a large bowl, toss the cubed potatoes with olive oil, minced garlic, oregano, thyme, paprika, salt, and pepper until evenly coated.',
      'Spread the potatoes in a single layer on the prepared baking sheet.',
      'Roast for 30-35 minutes, flipping halfway through, until potatoes are golden brown and crispy on the outside and tender inside.',
      'Remove from oven, garnish with fresh parsley, and serve hot.'
    ],
    cookingTime: '40 minutes',
    dietaryPreference: 'Vegan',
    cuisine: 'Italian'
  }
];

/**
 * Fallback Mock Recipe Generator based on input ingredients, dietary preference, and cuisine
 */
function generateMockRecipe(ingredientsList, dietaryPreference, cuisine) {
  const normalizedInputs = ingredientsList.map(i => i.trim().toLowerCase());
  
  // Try to find a matching recipe based on keywords
  let matchedRecipe = null;
  let maxMatches = 0;

  for (const recipe of MOCK_RECIPES) {
    let matches = 0;
    for (const keyword of recipe.keywords) {
      if (normalizedInputs.some(input => input.includes(keyword))) {
        matches++;
      }
    }
    // Filter by dietary preference constraints
    const matchesDiet = checkDietaryMatch(recipe.dietaryPreference, dietaryPreference);
    
    if (matches > maxMatches && matchesDiet) {
      maxMatches = matches;
      matchedRecipe = recipe;
    }
  }

  // If a recipe is matched with at least one keyword, return it
  if (matchedRecipe) {
    return {
      recipeName: matchedRecipe.recipeName,
      ingredients: matchedRecipe.ingredients,
      instructions: matchedRecipe.instructions,
      cookingTime: matchedRecipe.cookingTime
    };
  }

  // Dynamic Generator fallback if no specific recipe matched
  const cleanNames = ingredientsList.map(i => {
    const name = i.trim().toLowerCase();
    return name.charAt(0).toUpperCase() + name.slice(1);
  });
  
  const recipeName = `Simple Sautéed ${cleanNames.join(' & ')}`;
  
  // Custom mock recipe details using only user ingredients plus basic items (oil, water, salt)
  const ingredients = ingredientsList.map((ing, idx) => {
    const amounts = ['1 cup', '2 tbsp', '1 medium', '1/2 cup', 'to taste'];
    const amount = amounts[idx % amounts.length];
    return `${amount} ${ing.trim()}`;
  });

  // Strict additions: only basic items like salt, water, oil
  ingredients.push('2 tbsp Cooking Oil');
  ingredients.push('Water as needed');
  ingredients.push('Salt to taste');

  const instructions = [
    `Prepare your ingredients: ${ingredientsList.join(', ')} by washing and chopping them.`,
    'Heat cooking oil in a pan over medium heat.',
    `Add the prepared ingredients (${ingredientsList.join(', ')}) to the pan.`,
    'Sauté and cook for 8-10 minutes, adding a splash of water if needed to cook through.',
    'Season with salt to taste.',
    'Serve the simple dish immediately.'
  ];

  return {
    recipeName,
    ingredients,
    instructions,
    cookingTime: '15 minutes'
  };
}

/**
 * Basic dietary preference validation
 */
function checkDietaryMatch(recipeDiet, userDiet) {
  if (userDiet === 'Any') return true;
  if (userDiet === 'Non-Vegetarian') return true; // Can eat vegetarian/vegan as well
  if (userDiet === 'Vegetarian') {
    return recipeDiet === 'Vegetarian' || recipeDiet === 'Vegan';
  }
  if (userDiet === 'Vegan') {
    return recipeDiet === 'Vegan';
  }
  return true;
}

/**
 * Generate Recipe using Gemini API or fallback Mock Generator
 */
export async function generateRecipe(ingredients, dietaryPreference = 'Any', cuisine = 'Any') {
  // Clean inputs
  const ingredientsList = Array.isArray(ingredients) 
    ? ingredients 
    : ingredients.split(',').map(i => i.trim()).filter(Boolean);

  if (ingredientsList.length === 0) {
    throw new Error('At least one ingredient must be provided.');
  }

  // If no Gemini API Key is configured, fallback to Mock Generator
  if (!GEMINI_API_KEY) {
    console.log('No GEMINI_API_KEY found in environment. Using fallback Mock Recipe Generator.');
    // Add artificial delay of 1.5 seconds to simulate AI API latency for better UX
    await new Promise(resolve => setTimeout(resolve, 1500));
    return generateMockRecipe(ingredientsList, dietaryPreference, cuisine);
  }

  // AI Prompt Formulation - Strict Recipe Generator Rules
  const prompt = `You are a strict recipe generator.
Generate a recipe ONLY using these primary ingredients: ${ingredientsList.join(', ')}.

Rules:
- Do NOT add main ingredients that are not listed in the input above.
- You may add ONLY basic items like salt, water, oil.
- If the ingredients are limited, generate a simple recipe.
- The recipe name must reflect the given ingredients.
- Do NOT generate unrelated recipes.
- Adhere to the dietary preference requirement: ${dietaryPreference} (e.g. if Vegetarian/Vegan, ensure no meat/fish/dairy is used).
- If Cuisine style is specified as "${cuisine}" (other than "Any"), try to align the preparation technique to that cuisine using ONLY the allowed ingredients.

Your response must be a JSON object with the following keys and structure:
{
  "recipeName": "A name reflecting the given ingredients",
  "ingredients": [
    "List of ingredients with approximate measurements"
  ],
  "instructions": [
    "Step-by-step cooking steps using only the listed ingredients and basics"
  ],
  "cookingTime": "Estimated total preparation & cooking time (e.g., '25 minutes')"
}

Respond ONLY with the JSON object. Do not wrap it in markdown block quotes, backticks, or any other explanations.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.7
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API returned status code ${response.status}`);
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!responseText) {
      throw new Error('Empty response from Gemini API.');
    }

    // Parse the JSON returned by Gemini
    const recipe = JSON.parse(responseText.trim());
    return recipe;
    
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    console.log('Falling back to Mock Recipe Generator due to API error.');
    return generateMockRecipe(ingredientsList, dietaryPreference, cuisine);
  }
}

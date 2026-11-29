// GAME-CRAFTING-CATEGORIES index
// Public API for the crafting categories module.

export {
  defineCategory,
  getCategory,
  removeCategory,
  getAllCategories,
  updateCategory,
  findCategoryByName,
} from './define.js';

export {
  assignRecipeToCategory,
  getRecipeCategory,
  removeFromCategory,
  getRecipesByCategory,
  reassignRecipe,
  getCategoriesWithRecipes,
} from './assign.js';

export {
  registerRecipe,
  filterByCategory,
  filterByCategories,
  filterUncategorized,
  filterDiscovered,
  getCategoryCounts,
  getCategoryCount,
} from './filter.js';

export {
  registerCategory,
  displayCategories,
  searchCategories,
  getDisplayList,
  getDefaultCategories,
  hasCategories,
} from './display.js';

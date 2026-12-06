// one choice inside a dish, like Chicken for a Thukpa or Dhido for a Thakali set
// price: first row of choices is the full price, later rows are extras (0 means free)
// image: optional, shown on the dish page when this choice is picked
export interface FoodOption {
  label: string;
  price: number;
  veg?: boolean;
  image?: string;
}

// a row of choices, pick one
export interface OptionGroup {
  name: string;
  options: FoodOption[];
}

// one dish from menu.json, image is a path inside the assets folder
export interface FoodItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string; // matches a Category id, e.g. 'momo'
  image: string;
  veg: boolean;
  spicy: number; // 0 = not spicy, 3 = very spicy
  popular: boolean; // popular dishes show on the home page
  rating: number;
  prepTime: number; // minutes the kitchen needs
  ingredients: string[];
  optionGroups?: OptionGroup[]; // only dishes with choices have this
}

export interface Category {
  id: string;
  name: string;
  image: string;
}

// shape of menu.json
export interface MenuData {
  categories: Category[];
  items: FoodItem[];
}

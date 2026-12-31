import { Product } from './products';

export type ProductGuideSectionKey = 'benefits' | 'usage' | 'nutrition' | 'storage';

export const PRODUCT_GUIDE_SECTION_KEYS: readonly ProductGuideSectionKey[] = [
  'benefits',
  'usage',
  'nutrition',
  'storage',
] as const;

export interface ProductGuide {
  healthBenefits: string[];
  howToEnjoy: string;
  recommendedPortion: string;
  nutrition: string;
  richIn: string;
  storage: string;
  bestFor: string;
  whoItsFor: string;
  goodToKnow: string;
  hiddenSections?: ProductGuideSectionKey[];
}

interface GuideRule {
  keywords: string[];
  guide: ProductGuide;
}

const GUIDE_RULES: GuideRule[] = [
  // ================= NUTS =================
  {
    keywords: ['walnut'],
    guide: {
      healthBenefits: [
        'Rich in ALA omega-3 fats, which support heart health',
        'Studies show walnuts can help lower LDL cholesterol',
        'Contain polyphenol antioxidants, plus fibre and magnesium',
      ],
      howToEnjoy:
        'Eat raw as a snack. Chop over porridge, salads and yoghurt, or bake into banana bread, brownies and cakes. Toast lightly for deeper flavour.',
      recommendedPortion: '30 g, about 7 whole walnuts (14 halves).',
      nutrition: '(per 100 g) Energy 654 kcal | Protein 15 g | Fat 65 g | Carbs 14 g | Fibre 7 g | Sugars 3 g',
      richIn: 'ALA omega-3 (about 9 g), copper, manganese, magnesium',
      storage:
        'Refrigerate in an airtight container: the natural oils in this nut turn rancid faster in warm climates. Keeps 6–9 months chilled, longer in the freezer.',
      bestFor: 'Breakfast, baking, salads, heart-friendly snacking',
      whoItsFor: 'Adults focusing on heart health and anyone adding more plant omega-3 to their diet',
      goodToKnow:
        'Tree-nut allergen. The skin can taste slightly bitter, which is normal; discard any walnuts that smell sharp or paint-like (rancid).',
    },
  },
  {
    keywords: ['gourmia', 'smoked jalapeno', 'exotic lebanese', 'sour cream', 'salt & pepper', 'lightly salted'],
    guide: {
      healthBenefits: [
        'High in vitamin E, a powerful antioxidant that protects cells from oxidative stress',
        'Rich in heart-friendly monounsaturated fats and plant protein',
        'Good source of magnesium and dietary fibre for steady daily energy',
      ],
      howToEnjoy:
        'Enjoy straight from the resealable pouch for gourmet snacking, pair with cheese boards and Mocktails, or crush lightly over salads and grain bowls.',
      recommendedPortion: '28–30 g (about 20–23 roasted almonds).',
      nutrition: '(per 100 g) Energy 590 kcal | Protein 21 g | Fat 52 g | Carbs 20 g | Fibre 11 g | Sugars 4 g',
      richIn: 'Vitamin E, magnesium, manganese, riboflavin (B2)',
      storage:
        'Reseal the pouch tightly after each serving and keep in a cool, dry place away from sunlight and humidity to preserve gourmet crunch.',
      bestFor: 'Gourmet snacking, entertaining, desk snacks, gifting',
      whoItsFor: 'Flavour lovers seeking savoury seasoned whole almonds with clean nut nutrition',
      goodToKnow:
        'Tree-nut allergen (almonds); seasoning blends may contain dairy/spice aromatics depending on flavour.',
    },
  },
  {
    keywords: ['almond'],
    guide: {
      healthBenefits: [
        'High in vitamin E to support skin radiance and cellular protection',
        'Rich in monounsaturated fats that help maintain healthy cholesterol levels',
        'Provides magnesium, calcium, and fibre for sustained satiety between meals',
      ],
      howToEnjoy:
        'Snack by the handful, slice over oatmeal or smoothie bowls, toss into salads and biryani, or pair with dark chocolate and dates.',
      recommendedPortion: '30 g, about 23 whole almonds.',
      nutrition: '(per 100 g) Energy 579 kcal | Protein 21 g | Fat 50 g | Carbs 22 g | Fibre 12 g | Sugars 4 g',
      richIn: 'Vitamin E, magnesium, manganese, calcium, plant protein',
      storage:
        'Keep in a cool, dry airtight jar away from moisture. Refrigerate after opening in warm climates for up to 6 months.',
      bestFor: 'Daily snacking, porridge toppings, baking, almond butter',
      whoItsFor: 'Active adults, students, and families looking for a crunchy low-sugar everyday snack',
      goodToKnow:
        'Tree-nut allergen. Soaking raw almonds overnight makes them softer to digest if preferred.',
    },
  },
  {
    keywords: ['cashew'],
    guide: {
      healthBenefits: [
        'Packed with copper, zinc, and iron to support energy metabolism and immunity',
        'Source of heart-friendly unsaturated fats and creamy plant-based protein',
        'Contains magnesium that contributes to normal muscle and nerve function',
      ],
      howToEnjoy:
        'Enjoy straight out of the jar as a snack, stir into traditional Sri Lankan curries and fried rice, or blend soaked cashews into dairy-free cream sauces.',
      recommendedPortion: '30 g, about 16–18 whole cashews.',
      nutrition: '(per 100 g) Energy 553 kcal | Protein 18 g | Fat 44 g | Carbs 30 g | Fibre 3 g | Sugars 6 g',
      richIn: 'Copper, magnesium, zinc, iron, phosphorus',
      storage:
        'Store tightly sealed in a cool, dry cupboard or refrigerate in humid weather so cashews stay crisp and never soften.',
      bestFor: 'Snacking, curries, festive rice dishes, vegan creams',
      whoItsFor: 'Everyone from everyday snackers to home cooks preparing rich Sri Lankan meals',
      goodToKnow:
        'Tree-nut allergen. Naturally lower in fibre than almonds but higher in essential trace minerals like copper.',
    },
  },
  {
    keywords: ['pistachio'],
    guide: {
      healthBenefits: [
        'Contains eye-supporting antioxidants lutein and zeaxanthin alongside vitamin B6',
        'Rich in dietary fibre and plant protein for mindful, satisfying snacking',
        'Good source of potassium and unsaturated fats for cardiovascular balance',
      ],
      howToEnjoy:
        'Crack and snack mindfully, sprinkle crushed kernels over desserts, baklava, yoghurt, or savoury pilafs and herb crusts.',
      recommendedPortion: '30 g shelled (about 45 kernels, or roughly 50–60 g in-shell).',
      nutrition: '(per 100 g shelled) Energy 562 kcal | Protein 20 g | Fat 45 g | Carbs 28 g | Fibre 10 g | Sugars 8 g',
      richIn: 'Vitamin B6, potassium, copper, manganese, lutein',
      storage:
        'Keep in an airtight container in a cool, dry spot or refrigerate to prevent moisture from dulling the natural crunch.',
      bestFor: 'Mindful snacking, dessert garnishes, festive platters',
      whoItsFor: 'Snackers watching portions and pastry or dessert enthusiasts',
      goodToKnow:
        'Tree-nut allergen. Naturally open shells make shelling effortless—avoid forcing tightly closed unripe shells with teeth.',
    },
  },
  {
    keywords: ['peanut'],
    guide: {
      healthBenefits: [
        'High in plant-based protein (25 g+ per 100 g) for muscle repair and fullness',
        'Rich in niacin (vitamin B3), folate, and antioxidant resveratrol',
        'Provides monounsaturated fats and biotin to support healthy energy levels',
      ],
      howToEnjoy:
        'Eat raw or dry-roast at home, blend into natural peanut butter, crush into pad thai and satay sauces, or toss into spicy trail mixes.',
      recommendedPortion: '30 g, about 28 whole peanut kernels.',
      nutrition: '(per 100 g) Energy 567 kcal | Protein 26 g | Fat 49 g | Carbs 16 g | Fibre 8 g | Sugars 4 g',
      richIn: 'Niacin (B3), folate, vitamin E, magnesium, plant protein',
      storage:
        'Store in a cool, dry airtight jar away from humidity; refrigerate for extended shelf life in tropical climates.',
      bestFor: 'High-protein snacking, homemade peanut butter, cooking & roasting',
      whoItsFor: 'Gym-goers, budget-smart protein seekers, and home cooks',
      goodToKnow:
        'Legume (peanut) allergen. Whole raw peanuts can be soaked, boiled, or lightly dry-roasted to taste.',
    },
  },
  {
    keywords: ['pecan'],
    guide: {
      healthBenefits: [
        'Among the highest antioxidant-containing tree nuts, rich in polyphenols and vitamin E',
        'Packed with healthy monounsaturated fats supporting heart wellness',
        'Provides zinc and manganese to assist bone and immune health',
      ],
      howToEnjoy:
        'Enjoy raw for their naturally buttery sweetness, toast with a pinch of cinnamon, or fold into pies, oats, pancakes, and roasted vegetable salads.',
      recommendedPortion: '30 g, about 15–18 pecan halves.',
      nutrition: '(per 100 g) Energy 691 kcal | Protein 9 g | Fat 72 g | Carbs 14 g | Fibre 10 g | Sugars 4 g',
      richIn: 'Manganese, copper, thiamine (B1), zinc, vitamin E',
      storage:
        'Refrigerate or freeze in an airtight bag or jar to protect their delicate high-oil content and sweet flavour.',
      bestFor: 'Baking, oatmeal toppings, gourmet salads, indulgent snacking',
      whoItsFor: 'Bakers and those wanting a naturally sweet, buttery low-carb nut',
      goodToKnow:
        'Tree-nut allergen. Very low in net digestible carbohydrates, fitting easily into keto or low-carb routines.',
    },
  },
  {
    keywords: ['macadamia'],
    guide: {
      healthBenefits: [
        'Exceptionally rich in heart-healthy monounsaturated fats (including oleic acid)',
        'Low in net carbohydrates while supplying dietary fibre and thiamine',
        'Contains tocotrienols and flavonoids that help combat oxidative stress',
      ],
      howToEnjoy:
        'Savour slowly on their own, pair with white chocolate or berries in cookies, or chop over grilled fish and creamy tropical salads.',
      recommendedPortion: '30 g, about 10–12 whole macadamia nuts.',
      nutrition: '(per 100 g) Energy 718 kcal | Protein 8 g | Fat 76 g | Carbs 14 g | Fibre 9 g | Sugars 5 g',
      richIn: 'Manganese, thiamine (B1), copper, monounsaturated fats',
      storage:
        'Keep tightly sealed in the refrigerator after opening so the rich creamy oils stay fresh and crisp.',
      bestFor: 'Luxury snacking, artisan cookies, cheese pairings',
      whoItsFor: 'Keto/low-carb followers and gourmet nut connoisseurs',
      goodToKnow:
        'Tree-nut allergen. Keep out of reach of pets, especially dogs, as macadamias are toxic to canines.',
    },
  },
  {
    keywords: ['hazelnut'],
    guide: {
      healthBenefits: [
        'Rich source of vitamin E and folate supporting cardiovascular and cellular wellness',
        'Contains proanthocyanidin antioxidants concentrated in the brown inner skin',
        'Provides manganese, copper, and healthy oleic fats for steady energy',
      ],
      howToEnjoy:
        'Snack roasted or raw, blend with cocoa to craft homemade chocolate-hazelnut spread, or fold chopped nuts into brownies, granola, and coffee cakes.',
      recommendedPortion: '30 g, about 20–22 hazelnuts.',
      nutrition: '(per 100 g) Energy 628 kcal | Protein 15 g | Fat 61 g | Carbs 17 g | Fibre 10 g | Sugars 4 g',
      richIn: 'Vitamin E, manganese, copper, folate, thiamine (B1)',
      storage:
        'Store airtight in a cool, dark pantry or refrigerate to retain nutty aroma for up to 6 months.',
      bestFor: 'Baking, chocolate pairings, homemade spreads, snacking',
      whoItsFor: 'Home bakers, coffee lovers, and antioxidant-focused snackers',
      goodToKnow:
        'Tree-nut allergen. Toast briefly and rub in a clean towel if you want to remove the papery skins for pastry recipes.',
    },
  },
  {
    keywords: ['brazil'],
    guide: {
      healthBenefits: [
        'Nature’s richest food source of selenium, vital for thyroid hormone metabolism and immunity',
        'High in magnesium, copper, and antioxidant ellagic acid',
        'Supports healthy lipid profiles through polyunsaturated and monounsaturated fats',
      ],
      howToEnjoy:
        'Eat 1–2 whole kernels with breakfast, slice thinly over porridge, or add to raw trail mixes and energy bars.',
      recommendedPortion: '10–15 g (2–3 Brazil nuts per day easily meets daily selenium needs).',
      nutrition: '(per 100 g) Energy 659 kcal | Protein 14 g | Fat 67 g | Carbs 12 g | Fibre 8 g | Sugars 2 g',
      richIn: 'Selenium, magnesium, copper, phosphorus, thiamine (B1)',
      storage:
        'Refrigerate in a sealed jar or pouch because their high polyunsaturated fat content softens quickly in warm humidity.',
      bestFor: 'Daily selenium support, morning nutrition, trail mixes',
      whoItsFor: 'Adults seeking natural thyroid and immune mineral support',
      goodToKnow:
        'Tree-nut allergen. Stick to 2–3 kernels daily rather than large handfuls so selenium intake stays within safe optimal levels.',
    },
  },
  {
    keywords: ['pine nut', 'pine-nut'],
    guide: {
      healthBenefits: [
        'Contains pinolenic acid, a natural fatty acid linked to appetite satisfaction',
        'Rich in manganese, vitamin K, and magnesium for bone and blood health',
        'Provides vitamin E and zinc for cellular defence',
      ],
      howToEnjoy:
        'Toast lightly in a dry pan for 2–3 minutes and blend into fresh basil pesto, or scatter over hummus, pastas, salads, and Middle Eastern rice.',
      recommendedPortion: '25–30 g (about 2 tablespoons).',
      nutrition: '(per 100 g) Energy 673 kcal | Protein 14 g | Fat 68 g | Carbs 13 g | Fibre 4 g | Sugars 4 g',
      richIn: 'Manganese, copper, vitamin K, magnesium, zinc',
      storage:
        'Always refrigerate or freeze in an airtight container; delicate pine nuts lose freshness quickly at room temperature.',
      bestFor: 'Classic pesto, pasta, grain bowls, Mediterranean platters',
      whoItsFor: 'Culinary cooks and Mediterranean food lovers',
      goodToKnow:
        'Tree-nut allergen. Watch closely when pan-toasting as they turn golden in seconds.',
    },
  },
  {
    keywords: ['energy mix', 'exotic mix', 'club mix', 'mix bundle', 'mixed nuts', 'fruity mix'],
    guide: {
      healthBenefits: [
        'Combines complementary proteins, healthy fats, and dietary fibre from multiple whole ingredients',
        'Provides fast natural energy balanced with slow-release nut lipids to curb cravings',
        'Delivers a broad spectrum of micronutrients including vitamin E, magnesium, and antioxidants',
      ],
      howToEnjoy:
        'Grab a quick handful straight from the pack during work or travel, pour over Greek yoghurt, or serve in sharing bowls for guests.',
      recommendedPortion: '30–40 g (one small handful).',
      nutrition: '(per 100 g approx.) Energy 520–610 kcal | Protein 12–18 g | Fat 36–52 g | Carbs 22–38 g | Fibre 7–9 g',
      richIn: 'Vitamin E, magnesium, potassium, plant antioxidants',
      storage:
        'Reseal tightly after opening and keep in a cool, dry cupboard away from heat and moisture.',
      bestFor: 'Work snacks, travel, pre/post-workout fuel, sharing boards',
      whoItsFor: 'Busy professionals, travellers, students, and families',
      goodToKnow:
        'Contains tree nuts (and may include peanuts/dried fruits depending on the specific mix). Give the pack a shake before scooping for an even blend.',
    },
  },

  // ================= SEEDS & SUPERFOODS =================
  {
    keywords: ['chia'],
    guide: {
      healthBenefits: [
        'Exceptionally rich in plant ALA omega-3 fats to support heart and brain health',
        'High in soluble and insoluble fibre that promotes gut regularity and lasting fullness',
        'Provides calcium, phosphorus, and magnesium for bone strength',
      ],
      howToEnjoy:
        'Mix 1–2 tablespoons into water, coconut milk, smoothies, or overnight chia pudding and allow 15–20 minutes to swell before enjoying.',
      recommendedPortion: '15–25 g (1 to 2 tablespoons per day).',
      nutrition: '(per 100 g) Energy 486 kcal | Protein 17 g | Fat 31 g | Carbs 42 g | Fibre 34 g | Sugars 0 g',
      richIn: 'ALA omega-3, dietary fibre, calcium, manganese, phosphorus',
      storage:
        'Keep in a dry, tightly sealed glass jar in a cool cupboard; stays fresh for up to 18 months.',
      bestFor: 'Chia puddings, hydration drinks, smoothies, overnight oats',
      whoItsFor: 'Active lifestyles, plant-based eaters, and anyone boosting daily fibre and omega-3 intake',
      goodToKnow:
        'Always pair chia seeds with plenty of liquid—never swallow dry spoonfuls directly.',
    },
  },
  {
    keywords: ['black seed', 'black-seed', 'kalonji', 'nigella'],
    guide: {
      healthBenefits: [
        'Contains natural thymoquinone, traditionally valued for immune and respiratory wellness',
        'Supports digestive comfort and provides plant antioxidants',
        'Supplies trace iron, calcium, and healthy polyunsaturated fatty acids',
      ],
      howToEnjoy:
        'Take 1/2 teaspoon crushed or whole with a spoon of raw honey each morning, steep in warm herbal tea, or sprinkle over flatbreads and curries.',
      recommendedPortion: '2–5 g daily (about 1/2 to 1 teaspoon).',
      nutrition: '(per 100 g) Energy 375 kcal | Protein 16 g | Fat 22 g | Carbs 44 g | Fibre 40 g | Sugars 2 g',
      richIn: 'Thymoquinone, dietary fibre, iron, calcium, linoleic acid',
      storage:
        'Store in an airtight amber or opaque container in a cool, dry place to protect volatile aromatic oils.',
      bestFor: 'Morning wellness routines, naan/bread toppings, spice tempering',
      whoItsFor: 'Adults seeking traditional Ayurvedic and prophetic immune-supportive botanicals',
      goodToKnow:
        'Has an assertive, peppery-oregano aroma. Consult your healthcare practitioner before taking concentrated amounts during pregnancy.',
    },
  },
  {
    keywords: ['flax'],
    guide: {
      healthBenefits: [
        'One of the richest plant sources of ALA omega-3 fatty acids and hormone-balancing lignans',
        'High in mucilage fibre supporting gentle digestion and cholesterol management',
        'Provides thiamine, copper, and plant protein',
      ],
      howToEnjoy:
        'Grind fresh in a spice grinder right before adding to smoothies, porridge, yoghurt, rotis, or use 1 tbsp ground flax + 3 tbsp water as a vegan egg replacer in baking.',
      recommendedPortion: '15–20 g (about 1.5–2 tablespoons daily).',
      nutrition: '(per 100 g) Energy 534 kcal | Protein 18 g | Fat 42 g | Carbs 29 g | Fibre 27 g | Sugars 1.5 g',
      richIn: 'ALA omega-3, lignans, thiamine (B1), copper, magnesium',
      storage:
        'Whole seeds keep well airtight in a cool pantry; once ground, refrigerate in a sealed jar and use within 2–3 weeks.',
      bestFor: 'Smoothies, fresh milling, rotis, egg-free baking',
      whoItsFor: 'Individuals focusing on digestion, heart health, and plant-based omega-3s',
      goodToKnow:
        'Whole flaxseeds often pass through undigested—lightly grinding or chewing thoroughly unlocks maximum omega-3 absorption.',
    },
  },
  {
    keywords: ['pumpkin'],
    guide: {
      healthBenefits: [
        'High in zinc and magnesium supporting immune resilience, restful sleep, and prostate health',
        'Rich in complete plant protein (about 30 g per 100 g) and iron',
        'Contains natural phytosterols and antioxidants that support cardiovascular wellness',
      ],
      howToEnjoy:
        'Munch straight raw or lightly toasted, scatter over soups, salads, and porridge, or blend into green smoothies and seed crackers.',
      recommendedPortion: '25–30 g (about 2 tablespoons).',
      nutrition: '(per 100 g) Energy 559 kcal | Protein 30 g | Fat 49 g | Carbs 11 g | Fibre 6 g | Sugars 1 g',
      richIn: 'Magnesium, zinc, iron, phosphorus, tryptophan',
      storage:
        'Keep in an airtight jar in a cool dark cupboard or refrigerate in warm climates to keep the green kernels sweet and crisp.',
      bestFor: 'Salad crunch, soup toppings, high-protein snacking, trail mixes',
      whoItsFor: 'Fitness enthusiasts, men’s wellness seekers, and plant-forward eaters',
      goodToKnow:
        'Nut-free snack option packed in a clean seed shell-free format ready to eat immediately.',
    },
  },
  {
    keywords: ['sunflower'],
    guide: {
      healthBenefits: [
        'Outstanding source of vitamin E supporting skin health and antioxidant defence',
        'Supplies selenium, folate, and B vitamins for daily cellular energy',
        'Rich in heart-friendly polyunsaturated fats and plant protein',
      ],
      howToEnjoy:
        'Eat raw or dry-pan toasted with a pinch of sea salt, sprinkle on salads and grain bowls, or blend into creamy nut-free sunflower seed butter.',
      recommendedPortion: '30 g (about 2–3 tablespoons).',
      nutrition: '(per 100 g) Energy 584 kcal | Protein 21 g | Fat 51 g | Carbs 20 g | Fibre 9 g | Sugars 3 g',
      richIn: 'Vitamin E, selenium, copper, vitamin B6, folate',
      storage:
        'Store in a sealed jar away from heat and sunlight, or chill in warm weather to keep oils fresh.',
      bestFor: 'Nut-free snacking, salad toppings, artisan bread crusts, homemade seed butter',
      whoItsFor: 'Kids, school lunchboxes, and anyone avoiding tree nuts',
      goodToKnow:
        'Shelled kernels are ready to eat straight from the pouch with zero shells to crack.',
    },
  },
  {
    keywords: ['hemp'],
    guide: {
      healthBenefits: [
        'Delivers complete, easily digestible plant protein containing all 9 essential amino acids',
        'Provides an optimal ~3:1 ratio of omega-6 to omega-3 fatty acids including GLA',
        'Packed with magnesium, iron, and zinc for recovery and stamina',
      ],
      howToEnjoy:
        'Sprinkle raw over smoothies, avocado toast, yoghurt, or warm pasta—never boil so delicate fatty acids stay intact.',
      recommendedPortion: '20–30 g (2 to 3 tablespoons).',
      nutrition: '(per 100 g) Energy 553 kcal | Protein 32 g | Fat 49 g | Carbs 9 g | Fibre 4 g | Sugars 1.5 g',
      richIn: 'Complete plant protein, magnesium, iron, zinc, GLA & ALA',
      storage:
        'Keep tightly sealed in the refrigerator after opening to preserve tender nutty creaminess and omega fats.',
      bestFor: 'Post-workout smoothies, breakfast bowls, savoury garnishes',
      whoItsFor: 'Athletes, vegans, vegetarians, and clean-eating families',
      goodToKnow:
        'Soft, creamy texture similar to pine nuts; naturally gluten-free and non-psychoactive food-grade hemp hearts.',
    },
  },
  {
    keywords: ['melon', 'watermelon'],
    guide: {
      healthBenefits: [
        'High in plant protein and arginine amino acids supporting stamina and blood flow',
        'Rich in magnesium, iron, and zinc for energy metabolism',
        'Source of B vitamins and healthy unsaturated fats for daily nutrition',
      ],
      howToEnjoy:
        'Lightly dry-toast in a skillet for crunchy snacking, blend into traditional gravies and korma sauces, or sprinkle over granola and desserts.',
      recommendedPortion: '25–30 g (about 2 tablespoons).',
      nutrition: '(per 100 g) Energy 557 kcal | Protein 28 g | Fat 47 g | Carbs 15 g | Fibre 4 g | Sugars 2 g',
      richIn: 'Magnesium, iron, zinc, manganese, protein',
      storage:
        'Keep sealed in a cool, dry glass jar away from kitchen steam.',
      bestFor: 'Snacking, rich curry bases, mithai sweets, seed mixes',
      whoItsFor: 'Vegetarians, home chefs, and crunchy seed snackers',
      goodToKnow:
        'Naturally hulled/shelled kernels ready to toast, cook, or grind without peeling.',
    },
  },
  {
    keywords: ['sesame', 'white sesame'],
    guide: {
      healthBenefits: [
        'Rich in calcium, copper, and magnesium supporting strong bones and joints',
        'Contains unique lignans (sesamin and sesamolin) that provide antioxidant protection',
        'Supplies plant protein and iron for daily vitality',
      ],
      howToEnjoy:
        'Toast gently until fragrant and golden, whisk into homemade tahini, scatter over stir-fries and salads, or press into traditional sesame jaggery sweets.',
      recommendedPortion: '15–20 g (1.5 to 2 tablespoons).',
      nutrition: '(per 100 g) Energy 573 kcal | Protein 18 g | Fat 50 g | Carbs 23 g | Fibre 12 g | Sugars 0.3 g',
      richIn: 'Calcium, copper, manganese, magnesium, iron, sesamin',
      storage:
        'Store in an airtight container in a cool pantry or refrigerator for up to 12 months.',
      bestFor: 'Tahini, Asian stir-fries, bread baking, traditional sweets',
      whoItsFor: 'Dairy-free calcium seekers and everyday home cooks',
      goodToKnow:
        'Sesame allergen. Gentle dry-toasting over low heat dramatically boosts nutty aroma—remove from the pan promptly so it does not scorch.',
    },
  },
  {
    keywords: ['quinoa'],
    guide: {
      healthBenefits: [
        'Complete plant protein pseudo-grain containing all nine essential amino acids including lysine',
        'Naturally gluten-free complex carbohydrate providing steady low-GI energy',
        'High in dietary fibre, iron, magnesium, and folate',
      ],
      howToEnjoy:
        'Rinse thoroughly under cold water, then simmer 1 cup quinoa in 2 cups water or stock for 15 minutes until fluffy; serve instead of rice or in warm salads.',
      recommendedPortion: '60 g dry weight (yields ~185 g cooked per serving).',
      nutrition: '(per 100 g dry) Energy 368 kcal | Protein 14 g | Fat 6 g | Carbs 64 g | Fibre 7 g | Sugars 2 g',
      richIn: 'Manganese, magnesium, phosphorus, folate, iron',
      storage:
        'Keep dry grains in a sealed pantry container away from moisture for up to 18 months.',
      bestFor: 'Rice alternative, Buddha bowls, protein salads, porridge',
      whoItsFor: 'Gluten-free diets, vegetarians, diabetics seeking lower-GI grains, and families',
      goodToKnow:
        'Always rinse dry quinoa well in a fine sieve before cooking to wash away natural bitter saponins.',
    },
  },
  {
    keywords: ['moringa'],
    guide: {
      healthBenefits: [
        'Nutrient-dense leafy green powder rich in antioxidants quercetin and chlorogenic acid',
        'Naturally provides plant iron, calcium, and vitamin A supporting vitality',
        'Helps balance daily green micronutrient intake with zero caffeine',
      ],
      howToEnjoy:
        'Whisk 1/2 to 1 teaspoon into warm water with lemon, blend into green smoothies, or stir into soups and curries off the heat.',
      recommendedPortion: '3–5 g daily (about 1 level teaspoon).',
      nutrition: '(per 100 g) Energy 285 kcal | Protein 25 g | Fat 5 g | Carbs 38 g | Fibre 24 g | Sugars 3 g',
      richIn: 'Vitamin A, iron, calcium, potassium, plant polyphenols',
      storage:
        'Keep tightly sealed in a cool, dark place away from light to preserve bright green chlorophyll colour.',
      bestFor: 'Morning wellness drinks, green smoothies, soup boosts',
      whoItsFor: 'Busy adults and plant-based eaters wanting an effortless daily greens boost',
      goodToKnow:
        'Start with 1/2 teaspoon per day to let your digestion adjust to its concentrated earthy taste and fibre.',
    },
  },
  {
    keywords: ['psyllium'],
    guide: {
      healthBenefits: [
        'Over 80% pure soluble dietary fibre supporting smooth, gentle digestive regularity',
        'Helps slow glucose absorption and maintain healthy LDL cholesterol levels',
        'Promotes comfortable fullness without harsh stimulants',
      ],
      howToEnjoy:
        'Stir 1 teaspoon briskly into a full 250 ml glass of water or juice and drink immediately, followed by another glass of plain water.',
      recommendedPortion: '5–10 g daily (1 to 2 teaspoons, divided if preferred).',
      nutrition: '(per 100 g) Energy 190 kcal | Protein 2 g | Fat 0.5 g | Carbs 88 g | Fibre 85 g | Sugars 0 g',
      richIn: 'Pure soluble mucilage fibre (zero net carbs)',
      storage:
        'Seal tightly in a bone-dry container away from steam, as husks rapidly absorb ambient humidity.',
      bestFor: 'Daily gut regularity, keto/gluten-free baking binder',
      whoItsFor: 'Adults aiming to increase soluble fibre comfortably or bake gluten-free breads',
      goodToKnow:
        'Always drink generous water alongside psyllium husk; take at least 1–2 hours apart from oral medications.',
    },
  },
  {
    keywords: ['apricot seed', 'apricot-seed', 'apricot kernel'],
    guide: {
      healthBenefits: [
        'Source of healthy monounsaturated fats and vitamin E',
        'Contains natural plant protein and dietary fibre',
        'Traditionally appreciated in small culinary portions for nutty depth',
      ],
      howToEnjoy:
        'Enjoy sparingly in small measured amounts raw or paired with sweet dried apricots and almonds.',
      recommendedPortion: 'Only a few kernels daily—follow mindful small-portion guidelines.',
      nutrition: '(per 100 g) Energy 560 kcal | Protein 22 g | Fat 46 g | Carbs 18 g | Fibre 8 g | Sugars 2 g',
      richIn: 'Vitamin E, healthy unsaturated fats, plant protein',
      storage:
        'Store in a cool, dry airtight jar out of direct sunlight.',
      bestFor: 'Small-portion wellness routines and traditional pairings',
      whoItsFor: 'Adults intentionally incorporating traditional apricot kernels into controlled routines',
      goodToKnow:
        'Contains natural amygdalin—never exceed modest adult serving limits and keep away from young children.',
    },
  },

  // ================= DRIED FRUITS & DATES =================
  {
    keywords: ['date', 'ajwa', 'medjool', 'mabroom', 'deglet'],
    guide: {
      healthBenefits: [
        'Provides quick natural energy from whole fruit sugars buffered by dietary fibre',
        'Rich in potassium and magnesium supporting heart rhythm and hydration',
        'Contains polyphenols and flavonoids that offer natural antioxidant protection',
      ],
      howToEnjoy:
        'Enjoy whole alongside Arabic or Ceylon tea, stuff with walnuts or almond butter for a rich snack, or blend into smoothies and caramel sauces as a refined-sugar alternative.',
      recommendedPortion: '30–40 g (about 2–3 dates, or 4–5 smaller Ajwa dates).',
      nutrition: '(per 100 g) Energy 277 kcal | Protein 2 g | Fat 0.2 g | Carbs 75 g | Fibre 7 g | Sugars 66 g',
      richIn: 'Potassium, copper, manganese, magnesium, vitamin B6',
      storage:
        'Keep in an airtight container in a cool pantry for up to 3 months, or refrigerate to preserve soft chewy moisture even longer.',
      bestFor: 'Pre-workout energy, iftar, sugar-free baking, stuffed nut treats',
      whoItsFor: 'Athletes, sweet-tooth snackers replacing refined sugar, and families',
      goodToKnow:
        'Check for pits before biting or blending. Mild white sugar crystallization on the skin is natural and harmless.',
    },
  },
  {
    keywords: ['cranberr'],
    guide: {
      healthBenefits: [
        'Rich in unique A-type proanthocyanidins (PACs) supporting urinary tract wellness',
        'Provides natural polyphenols and antioxidant compounds',
        'Adds tangy fruit fibre and quick energy to balanced snacks',
      ],
      howToEnjoy:
        'Scatter over leafy spinach salads with walnuts, bake into oatmeal cookies and scones, fold into festive rice pilafs, or mix with cashews and almonds.',
      recommendedPortion: '30–40 g (about 2–3 tablespoons).',
      nutrition: '(per 100 g) Energy 308 kcal | Protein 0.2 g | Fat 1 g | Carbs 82 g | Fibre 5 g | Sugars 65 g',
      richIn: 'Proanthocyanidins, vitamin E, manganese, dietary polyphenols',
      storage:
        'Seal tightly in a cool, dry jar or refrigerate so berries stay plump and chewy.',
      bestFor: 'Salads, trail mixes, festive baking, yoghurt bowls',
      whoItsFor: 'Fans of sweet-tart flavour and those supporting everyday urinary tract wellness',
      goodToKnow:
        'Cranberries are naturally very tart, so dried berries typically include a touch of cane sugar or juice for palatable balance.',
    },
  },
  {
    keywords: ['apricot'],
    guide: {
      healthBenefits: [
        'Concentrated source of beta-carotene (vitamin A) supporting healthy vision and skin',
        'High in potassium and non-heme iron to help combat everyday fatigue',
        'Gentle source of insoluble and soluble dietary fibre',
      ],
      howToEnjoy:
        'Snack whole at your desk, chop into warm porridge, tagines, and couscous, or pair with sharp cheddar and walnuts on grazing boards.',
      recommendedPortion: '30–40 g (about 4–5 whole dried apricots).',
      nutrition: '(per 100 g) Energy 241 kcal | Protein 3.4 g | Fat 0.5 g | Carbs 63 g | Fibre 7 g | Sugars 53 g',
      richIn: 'Vitamin A (beta-carotene), potassium, iron, copper',
      storage:
        'Keep in an airtight glass jar in a cool cupboard or fridge to prevent drying out.',
      bestFor: 'Desk snacking, savoury tagines, cheese platters, compotes',
      whoItsFor: 'Busy snackers, runners, and cooks balancing sweet & savoury dishes',
      goodToKnow:
        'Unsulphured natural apricots tend to be darker caramel-brown, while bright golden apricots keep colour longer—both offer rich nutrition.',
    },
  },
  {
    keywords: ['fig'],
    guide: {
      healthBenefits: [
        'Exceptionally rich in plant calcium, supporting bone density alongside potassium',
        'High in prebiotic dietary fibre promoting comfortable gut motility',
        'Contains iron, magnesium, and natural phenolic antioxidants',
      ],
      howToEnjoy:
        'Bite straight into their honey-sweet seedy centre, pair with goat cheese or walnuts, or simmer into breakfast compotes and artisan fruit breads.',
      recommendedPortion: '30–40 g (about 2–3 dried figs).',
      nutrition: '(per 100 g) Energy 249 kcal | Protein 3.3 g | Fat 1 g | Carbs 64 g | Fibre 10 g | Sugars 48 g',
      richIn: 'Dietary fibre, calcium, potassium, magnesium, manganese',
      storage:
        'Store airtight in a cool dry pantry; refrigerate in hot weather to keep skin supple.',
      bestFor: 'Digestive wellness, gourmet cheese boards, tea-time treats',
      whoItsFor: 'People seeking high-fibre natural sweets and plant-based calcium',
      goodToKnow:
        'Natural white frosting (“sugaring”) on dried figs comes from dried fruit sugars and confirms authentic natural drying.',
    },
  },
  {
    keywords: ['prune', 'plum'],
    guide: {
      healthBenefits: [
        'Renowned for natural sorbitol and prebiotic fibre supporting effortless digestive regularity',
        'Studies suggest daily prunes help support healthy bone mineral maintenance',
        'Packed with potassium, vitamin K, and protective polyphenols',
      ],
      howToEnjoy:
        'Enjoy 3–4 whole as an afternoon snack, stew gently with Ceylon cinnamon for breakfast, or chop into rich fruit cakes and savoury stews.',
      recommendedPortion: '35–50 g (about 4–5 pitted prunes).',
      nutrition: '(per 100 g) Energy 240 kcal | Protein 2.2 g | Fat 0.4 g | Carbs 64 g | Fibre 7 g | Sugars 38 g',
      richIn: 'Vitamin K, potassium, copper, boron, soluble & insoluble fibre',
      storage:
        'Keep in a sealed container in a cool spot or refrigerate for up to 6 months.',
      bestFor: 'Digestive comfort, morning oats, stewed compotes, baking',
      whoItsFor: 'Adults supporting gut regularity and long-term bone health',
      goodToKnow:
        'Pitted for convenience, though occasional stray pit fragments can occur—chew mindfully.',
    },
  },
  {
    keywords: ['black raisin', 'golden raisin', 'raisin'],
    guide: {
      healthBenefits: [
        'Provides quick iron, boron, and potassium to boost energy without fat or cholesterol',
        'Rich in polyphenol antioxidants and tartaric acid that support gut balance',
        'Naturally sweet whole-fruit alternative to processed candy',
      ],
      howToEnjoy:
        'Toss into biryanis, milk rice, curries, oats, or kids’ lunchboxes; soak overnight in warm water for a gentle morning tonic.',
      recommendedPortion: '30 g (about 2 tablespoons).',
      nutrition: '(per 100 g) Energy 299 kcal | Protein 3.1 g | Fat 0.5 g | Carbs 79 g | Fibre 4 g | Sugars 59 g',
      richIn: 'Potassium, iron, copper, manganese, resveratrol polyphenols',
      storage:
        'Seal tightly in a cool dry jar; store in the fridge if you want them to stay plump longer.',
      bestFor: 'Kids’ snacks, biryanis & pilafs, fruit cakes, overnight soaking',
      whoItsFor: 'Families, active kids, and everyday Sri Lankan & festive cooks',
      goodToKnow:
        'Pair with a small portion of nuts to slow sugar absorption and keep energy super steady.',
    },
  },
  {
    keywords: ['mango', 'pineapple', 'papaya', 'banana', 'kiwi', 'strawberr', 'cherr', 'peach', 'goji'],
    guide: {
      healthBenefits: [
        'Preserves concentrated fruit vitamins, organic acids, and carotenoid/anthocyanin antioxidants',
        'Delivers quick natural fruit energy and dietary fibre with zero cholesterol',
        'Convenient way to enjoy bright fruit nutrition all year round',
      ],
      howToEnjoy:
        'Enjoy straight from the pouch as a chewy fruit snack, snip into yoghurt parfaits, muesli, and muffins, or steep goji berries in hot herbal tea.',
      recommendedPortion: '30–40 g (a small handful).',
      nutrition: '(per 100 g approx.) Energy 310–350 kcal | Protein 1–3 g | Fat 0.5–1 g | Carbs 75–84 g | Fibre 5–8 g | Sugars 55–68 g',
      richIn: 'Fruit antioxidants, potassium, dietary fibre, vitamin C / beta-carotene',
      storage:
        'Keep sealed tightly in a cool, dry jar away from humidity so fruit slices remain pleasantly chewy.',
      bestFor: 'Lunchboxes, travel snacks, baking, smoothie bowls, tea infusions',
      whoItsFor: 'Fruit lovers, kids, hikers, and anyone swapping sugary candy for real fruit',
      goodToKnow:
        'Since water is removed during drying, dried fruit is more calorie- and sugar-dense per gram than fresh fruit—enjoy in measured handfuls.',
    },
  },

  // ================= SPICES & HERBS =================
  {
    keywords: ['cinnamon', 'cardamom', 'clove', 'pepper', 'rosemary', 'spice', 'nutmeg'],
    guide: {
      healthBenefits: [
        'Rich in aromatic essential oils and polyphenols with traditional digestive and anti-inflammatory benefits',
        'Helps enhance flavour naturally while reducing excess salt or refined sugar in cooking',
        'Traditionally prized in Sri Lankan cuisine and herbal wellness infusions',
      ],
      howToEnjoy:
        'Simmer whole spices into curries, biryanis, stews, and spiced Ceylon chai, or grind fresh as needed for maximum essential-oil aroma.',
      recommendedPortion: '1–3 g per dish or cup (pinch to 1/2 teaspoon).',
      nutrition: '(per 100 g whole spice) Rich in trace manganese, iron, calcium, and aromatic polyphenols; negligible calories per culinary serving',
      richIn: 'Volatile essential oils, manganese, plant polyphenols, dietary fibre',
      storage:
        'Store whole in an airtight glass jar in a cool, dark cupboard away from stove steam for up to 24 months.',
      bestFor: 'Sri Lankan curries, spiced teas, festive baking, aromatic infusions',
      whoItsFor: 'Home cooks, tea lovers, and connoisseurs of authentic whole Ceylon spices',
      goodToKnow:
        'Keep spices whole until just before cooking or steeping to lock in potent natural oils far longer than pre-ground powders.',
    },
  },

  // ================= GIFTS & HAMPERS =================
  {
    keywords: ['hamper', 'box', 'gift'],
    guide: {
      healthBenefits: [
        'Thoughtfully curated assortment combining nutrient-dense nuts, wholesome dried fruits, and gourmet treats',
        'Naturally rich in heart-healthy fats, plant protein, antioxidants, and energy-sustaining fibre',
        'A nourishing alternative to overly processed sugary gift boxes',
      ],
      howToEnjoy:
        'Present ready-to-gift straight out of the packaging, arrange on a grazing platter for family gatherings, or enjoy individual pouches day by day.',
      recommendedPortion: '30 g per person per sitting across your favourite selections.',
      nutrition: 'Balanced assortment of whole nuts, dried fruits, and gourmet provisions (exact macros vary by item inside).',
      richIn: 'Vitamin E, magnesium, potassium, plant antioxidants, dietary fibre',
      storage:
        'Store unopened gift boxes in a cool, dry air-conditioned room away from sunlight; refrigerate sensitive nuts after unsealing jars.',
      bestFor: 'Birthdays, weddings, festive gifting, corporate appreciation, thank-you gifts',
      whoItsFor: 'Hosts, corporate teams, and loved ones who appreciate elevated, wholesome gifting',
      goodToKnow:
        'Contains mixed tree nuts (and may contain peanuts, seeds, or dairy-seasoned items). Custom greeting notes can be added at checkout.',
    },
  },
];

const CATEGORY_FALLBACKS: Record<string, ProductGuide> = {
  nuts: GUIDE_RULES[2].guide, // Almonds style healthy-fat nut fallback
  'dried-fruits': GUIDE_RULES[19].guide, // Tropical dried fruit fallback
  dates: GUIDE_RULES[13].guide,
  seeds: GUIDE_RULES[10].guide, // Pumpkin/seed fallback
  spices: GUIDE_RULES[20].guide,
  'gifts-hampers': GUIDE_RULES[21].guide,
  'gourmia-products': GUIDE_RULES[1].guide,
};

export const PRODUCT_GUIDE_PREFIX = '__CEYLON_GUIDE__:';
const PRODUCT_GUIDES_STORAGE_KEY = 'ceylon_crunch_product_guides';

export function encodeGuideIntoExtendedAbout(
  guide: Partial<ProductGuide>,
  existingExtendedAbout?: string[]
): string[] {
  const preserved = (existingExtendedAbout || []).filter(
    (entry) => typeof entry === 'string' && !entry.startsWith(PRODUCT_GUIDE_PREFIX)
  );
  return [...preserved, `${PRODUCT_GUIDE_PREFIX}${JSON.stringify(guide)}`];
}

export function decodeGuideFromExtendedAbout(
  extendedAbout?: string[]
): Partial<ProductGuide> | null {
  if (!Array.isArray(extendedAbout)) return null;
  for (let i = extendedAbout.length - 1; i >= 0; i--) {
    const item = extendedAbout[i];
    if (typeof item === 'string' && item.startsWith(PRODUCT_GUIDE_PREFIX)) {
      try {
        const parsed = JSON.parse(item.slice(PRODUCT_GUIDE_PREFIX.length));
        if (parsed && typeof parsed === 'object') {
          return parsed as Partial<ProductGuide>;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function saveProductGuideLocally(
  keys: Array<string | undefined | null>,
  guide: Partial<ProductGuide>
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const raw = localStorage.getItem(PRODUCT_GUIDES_STORAGE_KEY);
    const map: Record<string, Partial<ProductGuide>> = raw ? JSON.parse(raw) : {};
    for (const k of keys) {
      if (k && typeof k === 'string') {
        map[k] = guide;
      }
    }
    localStorage.setItem(PRODUCT_GUIDES_STORAGE_KEY, JSON.stringify(map));
  } catch {}
}

export function getSavedProductGuide(
  id?: string,
  slug?: string
): Partial<ProductGuide> | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = localStorage.getItem(PRODUCT_GUIDES_STORAGE_KEY);
    if (!raw) return null;
    const map: Record<string, Partial<ProductGuide>> = JSON.parse(raw);
    return (id && map[id]) || (slug && map[slug]) || null;
  } catch {
    return null;
  }
}

export function formatNutritionFromRows(
  servingLabel: string,
  rows: Array<{ nutrient: string; amount: string }>,
  fallbackText?: string
): string {
  const validRows = rows
    .map((r) => ({ nutrient: r.nutrient.trim(), amount: r.amount.trim() }))
    .filter((r) => r.nutrient && r.amount);
  if (validRows.length > 0) {
    const label = servingLabel.trim() || 'per 100 g';
    return `(${label}) ${validRows.map((r) => `${r.nutrient} ${r.amount}`).join(' | ')}`;
  }
  return (fallbackText || '').trim();
}

function mergeProductGuide(
  base: ProductGuide,
  override?: Partial<ProductGuide> | null
): ProductGuide {
  if (!override) return base;
  const pickText = (val: unknown, fallback: string) =>
    typeof val === 'string' && val.trim().length > 0 ? val.trim() : fallback;
  const pickList = (val: unknown, fallback: string[]) => {
    if (!Array.isArray(val)) return fallback;
    const cleaned = val.map((item) => String(item || '').trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : fallback;
  };

  const pickHiddenSections = (val: unknown): ProductGuideSectionKey[] => {
    if (!Array.isArray(val)) return [];
    const validSet = new Set<ProductGuideSectionKey>(PRODUCT_GUIDE_SECTION_KEYS);
    return Array.from(
      new Set(
        val.filter((k): k is ProductGuideSectionKey =>
          validSet.has(k as ProductGuideSectionKey)
        )
      )
    );
  };

  return {
    healthBenefits: pickList(override.healthBenefits, base.healthBenefits),
    howToEnjoy: pickText(override.howToEnjoy, base.howToEnjoy),
    recommendedPortion: pickText(override.recommendedPortion, base.recommendedPortion),
    nutrition: pickText(override.nutrition, base.nutrition),
    richIn: pickText(override.richIn, base.richIn),
    storage: pickText(override.storage, base.storage),
    bestFor: pickText(override.bestFor, base.bestFor),
    whoItsFor: pickText(override.whoItsFor, base.whoItsFor),
    goodToKnow: pickText(override.goodToKnow, base.goodToKnow),
    hiddenSections: pickHiddenSections(override.hiddenSections),
  };
}

/**
 * Resolves the structured 9-section Product Guide for any catalog or admin-created product.
 */
export function getProductGuide(product: Product): ProductGuide {
  const haystack = `${product.slug} ${product.name} ${product.subtitle || ''}`.toLowerCase();

  let matched: ProductGuide | undefined;
  for (const rule of GUIDE_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
      matched = rule.guide;
      break;
    }
  }

  const base =
    matched ||
    CATEGORY_FALLBACKS[product.category] || {
      healthBenefits: [
        'Carefully selected whole ingredients offering balanced natural nourishment',
        'Supports everyday wellness with wholesome dietary fibre and essential micronutrients',
        'Free from unnecessary artificial fillers for clean everyday enjoyment',
      ],
      howToEnjoy:
        'Enjoy straight as a wholesome snack, pair with breakfast oats or yoghurt, or add to your favourite sweet and savoury recipes.',
      recommendedPortion: '30 g (about a small handful per serving).',
      nutrition: '(per 100 g) Wholesome whole-food macro profile; refer to pack details for exact values.',
      richIn: 'Natural antioxidants, trace minerals, dietary fibre',
      storage: product.storage?.trim() || 'Store sealed in a cool, dry place away from direct sunlight and humidity.',
      bestFor: 'Everyday healthy snacking, breakfast bowls, hosting & sharing',
      whoItsFor: 'Families and health-conscious individuals choosing better daily snacks',
      goodToKnow:
        product.allergenNotice?.trim() ||
        'Packed in a facility that handles tree nuts, peanuts, and seeds.',
    };

  // Respect explicit admin storage/allergen notes if a product has custom non-generic details
  const hasCustomStorage =
    Boolean(product.storage?.trim()) &&
    product.storage.trim().toLowerCase() !== 'store in a cool, dry place.';

  const resolvedBase: ProductGuide = {
    ...base,
    storage: matched ? base.storage : hasCustomStorage ? product.storage.trim() : base.storage,
  };

  const embeddedOverride = decodeGuideFromExtendedAbout(product.extendedAbout);
  const localOverride = embeddedOverride ? null : getSavedProductGuide(product.id, product.slug);
  return mergeProductGuide(resolvedBase, embeddedOverride || localOverride);
}

export interface NutritionBreakdown {
  servingLabel: string;
  rows: Array<{ nutrient: string; amount: string }>;
  rawText: string;
}

/**
 * Parses pipe-delimited nutrition strings into structured rows & serving label for tabular display.
 */
export function parseNutritionBreakdown(nutrition: string): NutritionBreakdown {
  const raw = (nutrition || '').trim();
  const servingMatch = raw.match(/^\(([^)]+)\)\s*(.*)$/);
  const servingLabel = servingMatch ? servingMatch[1].trim() : 'per 100 g';
  const body = (servingMatch ? servingMatch[2] : raw).trim();

  if (!body.includes('|')) {
    return { servingLabel, rows: [], rawText: raw };
  }

  const rows = body
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const firstSpace = part.indexOf(' ');
      if (firstSpace === -1) return { nutrient: part, amount: '' };
      return {
        nutrient: part.slice(0, firstSpace).trim(),
        amount: part.slice(firstSpace + 1).trim(),
      };
    });

  return { servingLabel, rows, rawText: raw };
}

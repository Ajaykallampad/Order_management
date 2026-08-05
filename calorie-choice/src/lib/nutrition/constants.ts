export type NutrientKey = 
  | 'vitaminA' 
  | 'vitaminC' 
  | 'vitaminD' 
  | 'vitaminE' 
  | 'vitaminK' 
  | 'thiamin' 
  | 'riboflavin' 
  | 'niacin' 
  | 'vitaminB6' 
  | 'folate' 
  | 'vitaminB12' 
  | 'calcium' 
  | 'iron' 
  | 'magnesium' 
  | 'zinc';

export interface NutrientReference {
  key: NutrientKey;
  label: string;
  rdaValue: number;
  unit: string;
  approximate?: boolean;
}

// ICMR-NIN RDA 2020 Values (Standard Adult Reference)
export const RDI_NUTRIENTS: Record<NutrientKey, NutrientReference> = {
  vitaminA: { key: 'vitaminA', label: 'Vitamin A', rdaValue: 1000, unit: 'mcg' },
  vitaminC: { key: 'vitaminC', label: 'Vitamin C', rdaValue: 80, unit: 'mg' },
  vitaminD: { key: 'vitaminD', label: 'Vitamin D', rdaValue: 15, unit: 'mcg' }, // 600 IU
  vitaminE: { key: 'vitaminE', label: 'Vitamin E', rdaValue: 10, unit: 'mg', approximate: true }, // approx
  vitaminK: { key: 'vitaminK', label: 'Vitamin K', rdaValue: 55, unit: 'mcg', approximate: true }, // approx
  thiamin: { key: 'thiamin', label: 'Thiamin (B1)', rdaValue: 1.8, unit: 'mg' },
  riboflavin: { key: 'riboflavin', label: 'Riboflavin (B2)', rdaValue: 2.5, unit: 'mg' },
  niacin: { key: 'niacin', label: 'Niacin (B3)', rdaValue: 18, unit: 'mg', approximate: true }, // approx
  vitaminB6: { key: 'vitaminB6', label: 'Vitamin B6', rdaValue: 2.4, unit: 'mg' },
  folate: { key: 'folate', label: 'Folate (B9)', rdaValue: 300, unit: 'mcg', approximate: true }, // approx
  vitaminB12: { key: 'vitaminB12', label: 'Vitamin B12', rdaValue: 2.5, unit: 'mcg' },
  calcium: { key: 'calcium', label: 'Calcium', rdaValue: 1000, unit: 'mg' },
  iron: { key: 'iron', label: 'Iron', rdaValue: 21, unit: 'mg' }, // Average
  magnesium: { key: 'magnesium', label: 'Magnesium', rdaValue: 340, unit: 'mg' },
  zinc: { key: 'zinc', label: 'Zinc', rdaValue: 17, unit: 'mg' },
};

export const MACRO_LABEL_REFERENCE = {
  calories: { label: 'Calories', rdaValue: 2000, unit: 'kcal' },
  totalFat: { label: 'Total Fat', rdaValue: 67, unit: 'g' }, // Approx 30% of 2000kcal
  saturatedFat: { label: 'Saturated Fat', rdaValue: 22, unit: 'g' }, // Approx 10%
  transFat: { label: 'Trans Fat', rdaValue: 2, unit: 'g' }, // < 1%
  addedSugar: { label: 'Added Sugar', rdaValue: 25, unit: 'g' }, // WHO rec
  sodium: { label: 'Sodium', rdaValue: 2000, unit: 'mg' } // ICMR max
};

export function calculatePercentRDA(key: string, value: number, isMacro = false): number | null {
  if (value === undefined || value === null || isNaN(value)) return null;
  
  if (isMacro) {
    const macroRef = MACRO_LABEL_REFERENCE[key as keyof typeof MACRO_LABEL_REFERENCE];
    if (!macroRef) return null;
    return Math.round((value / macroRef.rdaValue) * 100);
  }

  const nutrientRef = RDI_NUTRIENTS[key as NutrientKey];
  if (!nutrientRef) return null;

  return Math.round((value / nutrientRef.rdaValue) * 100);
}

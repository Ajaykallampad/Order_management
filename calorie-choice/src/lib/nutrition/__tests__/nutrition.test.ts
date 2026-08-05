import { calculatePercentRDA } from '../constants';

describe('Nutrition RDA Calculator', () => {
  it('should return null for an unknown nutrient key', () => {
    const result = calculatePercentRDA('unknownNutrient123', 50);
    expect(result).toBeNull();
  });

  it('should return a correct rounded percentage for a known nutrient', () => {
    // Vitamin C RDA is 80mg. 40mg should be 50%
    const resultVitC = calculatePercentRDA('vitaminC', 40);
    expect(resultVitC).toBe(50);

    // Calcium RDA is 1000mg. 333mg should be 33%
    const resultCalcium = calculatePercentRDA('calcium', 333);
    expect(resultCalcium).toBe(33);
  });

  it('should return a correct rounded percentage for a known macro', () => {
    // Calories RDA is 2000. 1500 kcal should be 75%
    const resultCal = calculatePercentRDA('calories', 1500, true);
    expect(resultCal).toBe(75);
  });
});

import { describe, it, expect } from 'vitest'
import { 
  rectangleArea, 
  circleArea, 
  trapezoidArea, 
  hexagonArea, 
  octagonArea, 
  ShapeAreaDict
} from './areas'

describe('Area Calculations', () => {
  describe('ShapeAreaDict', () => {
    it('calculates areas for all shapes correctly', () => {
      expect(ShapeAreaDict["RECTANGLE"]([5, 3])).toBe(15)
      expect(ShapeAreaDict["CIRCLE"]([1])).toBeCloseTo(Math.PI, 5)
      expect(ShapeAreaDict["TRAPEZOID"]([3, 7, 4])).toBe(20)
      expect(ShapeAreaDict["HEXAGON"]([1])).toBeCloseTo(3 * Math.sqrt(3) / 2, 5)
      expect(ShapeAreaDict["OCTAGON"]([1])).toBeCloseTo(2 * (1 + Math.sqrt(2)), 5)
    })
  })

  describe('rectangleArea', () => {
    it('calculates area of a rectangle correctly', () => {
      expect(rectangleArea([5, 3])).toBe(15)
      expect(rectangleArea([10, 7])).toBe(70)
      expect(rectangleArea([2.5, 4])).toBe(10)
    })

    it('handles zero dimensions', () => {
      expect(rectangleArea([0, 5])).toBe(0)
      expect(rectangleArea([5, 0])).toBe(0)
      expect(rectangleArea([0, 0])).toBe(0)
    })

    it('handles negative dimensions', () => {
      expect(rectangleArea([-5, 3])).toBe(-15)
      expect(rectangleArea([5, -3])).toBe(-15)
    })
  })

  describe('circleArea', () => {
    it('calculates area of a circle correctly', () => {
      expect(circleArea([1])).toBeCloseTo(Math.PI, 5)
      expect(circleArea([2])).toBeCloseTo(4 * Math.PI, 5)
      expect(circleArea([5])).toBeCloseTo(25 * Math.PI, 5)
    })

    it('handles zero radius', () => {
      expect(circleArea([0])).toBe(0)
    })

    it('handles negative radius', () => {
      expect(circleArea([-3])).toBeCloseTo(9 * Math.PI, 5)
    })
  })

  describe('trapezoidArea', () => {
    it('calculates area of a trapezoid correctly', () => {
      expect(trapezoidArea([3, 7, 4])).toBe(20)
      expect(trapezoidArea([5, 10, 6])).toBe(45)
      expect(trapezoidArea([2, 8, 3])).toBe(15)
    })

    it('handles zero dimensions', () => {
      expect(trapezoidArea([0, 5, 3])).toBe(7.5)
      expect(trapezoidArea([5, 0, 3])).toBe(7.5)
      expect(trapezoidArea([5, 5, 0])).toBe(0)
    })

    it('handles negative dimensions', () => {
      expect(trapezoidArea([-3, 7, 4])).toBe(8)
      expect(trapezoidArea([3, -7, 4])).toBe(-8)
      expect(trapezoidArea([3, 7, -4])).toBe(-20)
    })
  })

  describe('hexagonArea', () => {
    it('calculates area of a regular hexagon correctly', () => {
      // For side = 1, area = 3√3/2 ≈ 2.598
      expect(hexagonArea([1])).toBeCloseTo(3 * Math.sqrt(3) / 2, 5)
      
      // For side = 2, area = 12√3/2 ≈ 10.392
      expect(hexagonArea([2])).toBeCloseTo(12 * Math.sqrt(3) / 2, 5)
      
      // For side = 5, area = 75√3/2 ≈ 64.952
      expect(hexagonArea([5])).toBeCloseTo(75 * Math.sqrt(3) / 2, 5)
    })

    it('handles zero side length', () => {
      expect(hexagonArea([0])).toBe(0)
    })

    it('handles negative side length', () => {
      expect(hexagonArea([-3])).toBeCloseTo(27 * Math.sqrt(3) / 2, 5)
    })
  })

  describe('octagonArea', () => {
    it('calculates area of a trapezoid correctly', () => {
      // For side = 1, area = 2(1 + √2) ≈ 4.828
      expect(octagonArea([1])).toBeCloseTo(2 * (1 + Math.sqrt(2)), 5)
      
      // For side = 2, area = 8(1 + √2) ≈ 19.314
      expect(octagonArea([2])).toBeCloseTo(8 * (1 + Math.sqrt(2)), 5)
      
      // For side = 3, area = 18(1 + √2) ≈ 43.456
      expect(octagonArea([3])).toBeCloseTo(18 * (1 + Math.sqrt(2)), 5)
    })

    it('handles zero side length', () => {
      expect(octagonArea([0])).toBe(0)
    })

    it('handles negative side length', () => {
      expect(octagonArea([-2])).toBeCloseTo(8 * (1 + Math.sqrt(2)), 5)
    })
  })
})

import { describe, it, expect } from 'vitest'
import { 
  rectanglePerimeter, 
  circlePerimeter, 
  trapezoidPerimeter, 
  polygonPerimeter, 
  ShapePerimeterDict
} from '@/utilities/utils/perimeters'

describe('Perimeter Calculations', () => {
  describe('ShapePerimiterDict', () => {
    it('calculates perimeters for all shapes correctly', () => {
      expect(ShapePerimeterDict["RECTANGLE"]([5, 3])).toBe(16)
      expect(ShapePerimeterDict["CIRCLE"]([1])).toBeCloseTo(2*Math.PI, 5)
      expect(ShapePerimeterDict["TRAPEZOID"]([3, 7, 4, 5])).toBe(19)
      expect(ShapePerimeterDict["POLYGON"]([3, 6])).toBe(18)
    })
  })

  describe('rectanglePerimeter', () => {
    it('calculates perimeter of a rectangle correctly', () => {
      expect(rectanglePerimeter([5, 3])).toBe(16)
      expect(rectanglePerimeter([10, 7])).toBe(34)
      expect(rectanglePerimeter([2.5, 4])).toBe(13)
    })

    it('handles zero dimensions', () => {
      expect(rectanglePerimeter([0, 5])).toBe(10)
      expect(rectanglePerimeter([5, 0])).toBe(10)
      expect(rectanglePerimeter([0, 0])).toBe(0)
    })

    it('handles negative dimensions', () => {
      expect(rectanglePerimeter([-5, 3])).toBe(-4)
      expect(rectanglePerimeter([5, -3])).toBe(4)
    })
  })

  describe('circlePerimeter', () => {
    it('calculates perimeter of a circle correctly', () => {
      expect(circlePerimeter([1])).toBeCloseTo(2 * Math.PI, 5)
      expect(circlePerimeter([2])).toBeCloseTo(4 * Math.PI, 5)
      expect(circlePerimeter([5])).toBeCloseTo(10 * Math.PI, 5)
    })

    it('handles zero radius', () => {
      expect(circlePerimeter([0])).toBe(0)
    })

    it('handles negative radius', () => {
      expect(circlePerimeter([-3])).toBeCloseTo(-6 * Math.PI, 5)
    })
  })

  describe('trapezoidPerimeter', () => {
    it('calculates perimeter of a trapezoid correctly', () => {
      expect(trapezoidPerimeter([3, 7, 4, 5])).toBe(19)
      expect(trapezoidPerimeter([5, 10, 6, 8])).toBe(29)
      expect(trapezoidPerimeter([2, 8, 3, 4])).toBe(17)
    })

    it('handles zero dimensions', () => {
      expect(trapezoidPerimeter([0, 5, 3, 4])).toBe(12)
      expect(trapezoidPerimeter([5, 0, 3, 4])).toBe(12)
      expect(trapezoidPerimeter([5, 5, 0, 4])).toBe(14)
      expect(trapezoidPerimeter([5, 5, 3, 0])).toBe(13)
    })

    it('handles negative dimensions', () => {
      expect(trapezoidPerimeter([-3, 7, 4, 5])).toBe(13)
      expect(trapezoidPerimeter([3, -7, 4, 5])).toBe(5)
      expect(trapezoidPerimeter([3, 7, -4, 5])).toBe(11)
      expect(trapezoidPerimeter([3, 7, 4, -5])).toBe(9)
    })
  })

  describe('polygonPerimeter', () => {
    it('calculates perimeter of a regular polygon correctly', () => {
      // Square with side length 4
      expect(polygonPerimeter([4, 4])).toBe(16)
      
      // Hexagon with side length 3
      expect(polygonPerimeter([3, 6])).toBe(18)
      
      // Octagon with side length 2
      expect(polygonPerimeter([2, 8])).toBe(16)
      
      // Triangle with side length 5
      expect(polygonPerimeter([5, 3])).toBe(15)
    })

    it('handles zero side length', () => {
      expect(polygonPerimeter([0, 5])).toBe(0)
      expect(polygonPerimeter([0, 10])).toBe(0)
    })

    it('handles zero number of sides', () => {
      expect(polygonPerimeter([5, 0])).toBe(0)
      expect(polygonPerimeter([10, 0])).toBe(0)
    })

    it('handles negative side length', () => {
      expect(polygonPerimeter([-3, 4])).toBe(-12)
      expect(polygonPerimeter([-5, 6])).toBe(-30)
    })

    it('handles negative number of sides', () => {
      expect(polygonPerimeter([3, -4])).toBe(-12)
      expect(polygonPerimeter([5, -6])).toBe(-30)
    })

    it('handles decimal side lengths', () => {
      expect(polygonPerimeter([2.5, 4])).toBe(10)
      expect(polygonPerimeter([1.5, 6])).toBe(9)
    })
  })
})

import { describe, expect, it } from 'vitest'
import {
  normalizeCellValue,
  isEmptyValue,
  getDisplayText,
  getQrContent,
} from '../valueUtils'

describe('normalizeCellValue', () => {
  it('returns empty string for null', () => {
    expect(normalizeCellValue(null)).toBe('')
  })

  it('returns empty string for undefined', () => {
    expect(normalizeCellValue(undefined)).toBe('')
  })

  it('returns empty string for empty string', () => {
    expect(normalizeCellValue('')).toBe('')
  })

  it('trims whitespace from strings', () => {
    expect(normalizeCellValue('  hello  ')).toBe('hello')
  })

  it('returns empty string for whitespace-only strings', () => {
    expect(normalizeCellValue('   ')).toBe('')
  })

  it('converts numbers to strings', () => {
    expect(normalizeCellValue(123)).toBe('123')
  })

  it('converts zero to string', () => {
    expect(normalizeCellValue(0)).toBe('0')
  })

  it('converts booleans to strings', () => {
    expect(normalizeCellValue(true)).toBe('true')
    expect(normalizeCellValue(false)).toBe('false')
  })

  it('handles special characters', () => {
    expect(normalizeCellValue('hello\tworld')).toBe('hello\tworld')
  })
})

describe('isEmptyValue', () => {
  it('returns true for null', () => {
    expect(isEmptyValue(null)).toBe(true)
  })

  it('returns true for undefined', () => {
    expect(isEmptyValue(undefined)).toBe(true)
  })

  it('returns true for empty string', () => {
    expect(isEmptyValue('')).toBe(true)
  })

  it('returns true for whitespace-only strings', () => {
    expect(isEmptyValue('   ')).toBe(true)
    expect(isEmptyValue('\t\n ')).toBe(true)
  })

  it('returns false for non-empty strings', () => {
    expect(isEmptyValue('hello')).toBe(false)
  })

  it('returns false for numbers including zero', () => {
    expect(isEmptyValue(0)).toBe(false)
    expect(isEmptyValue(123)).toBe(false)
  })

  it('returns false for booleans', () => {
    expect(isEmptyValue(false)).toBe(false)
    expect(isEmptyValue(true)).toBe(false)
  })
})

describe('getDisplayText', () => {
  it('returns non-breaking space for null', () => {
    expect(getDisplayText(null)).toBe('\u00A0')
  })

  it('returns non-breaking space for undefined', () => {
    expect(getDisplayText(undefined)).toBe('\u00A0')
  })

  it('returns non-breaking space for empty string', () => {
    expect(getDisplayText('')).toBe('\u00A0')
  })

  it('returns non-breaking space for whitespace-only strings', () => {
    expect(getDisplayText('   ')).toBe('\u00A0')
  })

  it('returns trimmed value for non-empty strings', () => {
    expect(getDisplayText('  hello  ')).toBe('hello')
  })

  it('returns value as-is for valid strings', () => {
    expect(getDisplayText('Asset-123')).toBe('Asset-123')
  })
})

describe('getQrContent', () => {
  it('returns empty string for null', () => {
    expect(getQrContent(null)).toBe('')
  })

  it('returns empty string for undefined', () => {
    expect(getQrContent(undefined)).toBe('')
  })

  it('returns empty string for empty string', () => {
    expect(getQrContent('')).toBe('')
  })

  it('returns empty string for whitespace-only strings', () => {
    expect(getQrContent('   ')).toBe('')
  })

  it('trims whitespace from valid content', () => {
    expect(getQrContent('  ABC123  ')).toBe('ABC123')
  })

  it('returns value as-is for valid content', () => {
    expect(getQrContent('https://example.com')).toBe('https://example.com')
  })
})

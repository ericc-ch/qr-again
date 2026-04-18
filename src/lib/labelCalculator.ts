/**
 * Grid layout calculations for QR label printing
 */

import type { GridLayout } from '../types'

/**
 * A4 paper dimensions in millimeters.
 */
export const A4_DIMENSIONS = {
  width: 210,
  height: 297,
} as const

/**
 * Label box dimensions in millimeters.
 */
export const LABEL_DIMENSIONS = {
  width: 33,
  height: 15,
} as const

/**
 * Calculates the optimal grid layout for labels on an A4 page.
 *
 * The calculation determines how many labels fit on a page based on:
 * - A4 page dimensions (210mm × 297mm)
 * - Label dimensions (33mm × 15mm)
 * - Horizontal and vertical gaps between labels
 *
 * The algorithm maximizes label count while centering the grid on the page.
 *
 * @param hGap - Horizontal gap between labels in millimeters (default: 2)
 * @param vGap - Vertical gap between labels in millimeters (default: 2)
 * @returns GridLayout with columns, rows, labelsPerPage, and margins
 */
export function calculateGridLayout(
  hGap: number = 2,
  vGap: number = 2,
): GridLayout {
  const { width: a4Width, height: a4Height } = A4_DIMENSIONS
  const { width: labelWidth, height: labelHeight } = LABEL_DIMENSIONS

  // Calculate how many columns fit (label width + gap between labels)
  const effectiveLabelWidth = labelWidth + hGap

  // Calculate how many rows fit (label height + gap between labels)
  const effectiveLabelHeight = labelHeight + vGap

  // Calculate maximum columns and rows that fit on the page
  const columns = Math.max(1, Math.floor(a4Width / effectiveLabelWidth))
  const rows = Math.max(1, Math.floor(a4Height / effectiveLabelHeight))

  // Calculate actual space used by labels and gaps
  const totalContentWidth = columns * labelWidth + (columns - 1) * hGap
  const totalContentHeight = rows * labelHeight + (rows - 1) * vGap

  // Calculate margins to center the content
  const horizontalMargin = (a4Width - totalContentWidth) / 2
  const verticalMargin = (a4Height - totalContentHeight) / 2

  return {
    columns,
    rows,
    labelsPerPage: columns * rows,
    horizontalMargin: Math.max(0, horizontalMargin),
    verticalMargin: Math.max(0, verticalMargin),
  }
}

/**
 * Calculates the total number of pages needed for a given number of labels.
 *
 * @param totalLabels - Total number of labels to print
 * @param labelsPerPage - Number of labels that fit on one page
 * @returns Number of pages required
 */
export function calculatePageCount(
  totalLabels: number,
  labelsPerPage: number,
): number {
  if (labelsPerPage <= 0) return 1
  return Math.ceil(totalLabels / labelsPerPage)
}

/**
 * Gets the labels for a specific page.
 *
 * @param allLabels - Array of all label data
 * @param pageIndex - Zero-based page index
 * @param labelsPerPage - Number of labels per page
 * @returns Array of labels for the specified page
 */
export function getLabelsForPage<T>(
  allLabels: T[],
  pageIndex: number,
  labelsPerPage: number,
): T[] {
  const startIndex = pageIndex * labelsPerPage
  const endIndex = startIndex + labelsPerPage
  return allLabels.slice(startIndex, endIndex)
}

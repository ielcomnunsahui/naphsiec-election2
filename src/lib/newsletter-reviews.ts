export function isValidNewsletterRating(rating: number): boolean {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5;
}
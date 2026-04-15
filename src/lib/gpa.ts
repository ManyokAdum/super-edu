/** Map percentage (0–100) to 4.0 GPA scale. */
export function percentageToGpa(score: number): number {
  const clamped = Math.min(100, Math.max(0, score));
  return Math.round((clamped / 100) * 4 * 100) / 100;
}

/** Average GPA from course scores (0–100). */
export function averageScoresToGpa(scores: number[]): number | null {
  if (!scores.length) return null;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  return percentageToGpa(avg);
}

export function letterFromGpa(gpa: number): string {
  if (gpa >= 3.7) return "A";
  if (gpa >= 3.3) return "A-";
  if (gpa >= 3.0) return "B+";
  if (gpa >= 2.7) return "B";
  if (gpa >= 2.0) return "C";
  return "F";
}

export function standingFromGpa(gpa: number): string {
  if (gpa >= 3.5) return "Dean's List";
  if (gpa >= 3.0) return "Good Standing";
  return "Probation";
}

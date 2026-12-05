export function normalizeBoardDescription(value: string): string | null {
    const normalized = value.replace(/\s+/g, ' ').trim();
    return normalized === '' ? null : normalized;
}

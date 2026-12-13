export function minorToXmr(amountMinor: bigint): string {
    const base = 10n ** 12n;
    const whole = amountMinor / base;
    const frac = (amountMinor % base).toString().padStart(12, '0');
    return `${whole}.${frac}`;
}
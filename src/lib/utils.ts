export function normalizePhone(phone: string): string | null {
    const cleaned = phone.replace(/\s+/g, '').trim();

    if (!/^\d+$/.test(cleaned)) { // only numeric characters
        return null;
    }

    if (/^09\d{9}$/.test(cleaned)) {// starts by 0 and has 11 digits
        return cleaned;
    }

    if (/^9\d{9}$/.test(cleaned)) {// starts without 0 and has 10 digits
        return '0' + cleaned;
    }

    return null;
}
import { unwrapOption } from '@solana/kit';

import type { Extension, Mint } from './generated';

type ExtensionKind = Extension['__kind'];

/**
 * Reviews decoded mint extension kinds against a caller-approved allowlist.
 * A successful result only indicates a match to that policy, not transfer safety.
 */
export function reviewMintExtensions(
    mint: Pick<Mint, 'isInitialized' | 'extensions'>,
    allowedExtensions: readonly ExtensionKind[],
): {
    isInitialized: boolean;
    extensionKinds: readonly ExtensionKind[];
    unapprovedExtensions: readonly ExtensionKind[];
    duplicateExtensions: readonly ExtensionKind[];
    matchesPolicy: boolean;
} {
    const extensions = unwrapOption(mint.extensions) ?? [];
    const extensionKinds = extensions.map(extension => extension.__kind);
    const allowed = new Set(allowedExtensions);
    const seen = new Set<ExtensionKind>();
    const duplicates = new Set<ExtensionKind>();
    for (const kind of extensionKinds) {
        if (seen.has(kind)) duplicates.add(kind);
        seen.add(kind);
    }
    const unapprovedExtensions = [...seen].filter(kind => kind === 'Uninitialized' || !allowed.has(kind));
    return {
        isInitialized: mint.isInitialized,
        extensionKinds,
        unapprovedExtensions,
        duplicateExtensions: [...duplicates],
        matchesPolicy: mint.isInitialized && unapprovedExtensions.length === 0 && duplicates.size === 0,
    };
}

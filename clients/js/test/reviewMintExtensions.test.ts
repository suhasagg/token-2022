import { address, none, some } from '@solana/kit';
import { expect, it } from 'vitest';

import { type Mint, reviewMintExtensions } from '../src';

it('accepts initialized mints with no extensions under an empty allowlist', () => {
    expect(reviewMintExtensions({ isInitialized: true, extensions: none() }, []).matchesPolicy).toBe(true);
    expect(reviewMintExtensions({ isInitialized: false, extensions: none() }, []).matchesPolicy).toBe(false);
});

it('reports unapproved extensions without silently allowing transfer hooks', () => {
    const authority = address('6YG6ggAzLnqu1oV56HELbmvfyveD3JKmCmEWGU9W6RK2');
    const mint: Pick<Mint, 'isInitialized' | 'extensions'> = {
        isInitialized: true,
        extensions: some([
            { __kind: 'NonTransferable' },
            { __kind: 'TransferHook', authority, programId: authority },
        ]),
    };
    expect(reviewMintExtensions(mint, ['NonTransferable'])).toMatchObject({
        extensionKinds: ['NonTransferable', 'TransferHook'],
        unapprovedExtensions: ['TransferHook'],
        matchesPolicy: false,
    });
    expect(reviewMintExtensions(mint, ['NonTransferable', 'TransferHook']).matchesPolicy).toBe(true);
});

it('rejects duplicate extension kinds even if approved', () => {
    const mint: Pick<Mint, 'isInitialized' | 'extensions'> = {
        isInitialized: true,
        extensions: some([{ __kind: 'NonTransferable' }, { __kind: 'NonTransferable' }]),
    };
    expect(reviewMintExtensions(mint, ['NonTransferable'])).toMatchObject({
        duplicateExtensions: ['NonTransferable'],
        matchesPolicy: false,
    });
});

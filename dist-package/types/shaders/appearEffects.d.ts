/**
 * Style-Aware Dice Appear & Disappear Shader Effect Registry.
 *
 * Maps every one of the 48 ORC dice shader presets onto 1 of 8 bespoke WebGPU
 * vertex + fragment transition shaders tailored to that die's material archetype
 * and visual identity (crystal condensation, volcanic ember forge, molten metal
 * cast, quicksilver coalescence, spectral mist phase, runic stone assembly,
 * chromatic prism shimmer, or holographic cyber scanline).
 *
 * Pure deterministic data & helper module — zero DOM, zero RNG, zero clocks.
 */
export type DiceAppearEffectId = 'auto' | 'crystal-condense' | 'ember-forge' | 'metallic-cast' | 'mercury-coalesce' | 'spectral-mist' | 'stone-assemble' | 'prism-shimmer' | 'cyber-scan';
export type ResolvedDiceAppearEffectId = Exclude<DiceAppearEffectId, 'auto'>;
export interface DiceAppearEffectSpec {
    readonly id: ResolvedDiceAppearEffectId;
    readonly shaderMode: number;
    readonly name: string;
    readonly shortLabel: string;
    readonly description: string;
    readonly appearDurationSec: number;
    readonly disappearDurationSec: number;
    readonly edgeTintHex: string;
}
export declare const DICE_APPEAR_EFFECTS: readonly DiceAppearEffectSpec[];
export declare const APPEAR_EFFECT_INDEX_MAP: Readonly<Record<ResolvedDiceAppearEffectId, number>>;
/**
 * Resolves the canonical appear/disappear shader effect tailored to any ORC preset layer.
 * Every one of the 48 presets maps cleanly to an unmistakable style-matched transition.
 */
export declare function resolveDieAppearEffect(layer: string): ResolvedDiceAppearEffectId;
export declare function getDiceAppearEffectSpec(effectOrLayer: DiceAppearEffectId | string, fallbackLayer?: string): DiceAppearEffectSpec;

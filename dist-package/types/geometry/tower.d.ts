/**
 * Zero-Three.js Gothic Royal Purple Velvet & Stitched Leather 3D Dice Tower Builder.
 * Emits raw interleaved static meshes (pos3, norm3, uv2 = 8 floats/vertex) batched into
 * 3 draw calls matching `TrayGeometryBundle` so the GPU backend reuses `trayPipeline`
 * and the velvet/leather textures with zero additional render pipelines:
 *  - feltMesh:  Royal plum velvet catch tray bed (with woven ORC logo constellation),
 *               velvet catch walls, velvet-lined tower shaft backing, 3 velvet-padded
 *               staggered interior baffles, and flared velvet top drop hopper.
 *  - woodMesh:  Matte black stitched PU-leather Gothic tower shell with corner buttresses,
 *               crenellated battlements, open arched front viewing window & exit portal,
 *               side Gothic viewing lancets, and chamfered outer catch tray shell.
 *  - brassMesh: Brushed nickel-silver arch trim studs, Gothic keystone, crown cornice
 *               molding, battlement corner finials, and catch-tray snap rivets.
 *
 * All structural coordinates are exported in `TOWER_DIMS` so host physics engines
 * (e.g. Rapier3D) can build exact 1:1 collision volumes with zero drift.
 */
import { TrayGeometryBundle } from './tray';
export interface TowerBaffleSpec {
    /** Z coordinate where the baffle attaches to a shaft wall */
    z0: number;
    /** Y height of the top velvet surface at z0 */
    y0: number;
    /** Z coordinate of the free lower lip inside the shaft */
    z1: number;
    /** Y height of the top velvet surface at z1 */
    y1: number;
    /** Structural slab thickness perpendicular to the ramp */
    thickness: number;
    /** Which shaft wall the baffle is anchored to */
    anchor: 'back' | 'front';
}
export declare const TOWER_DIMS: {
    /** Interior shaft half-width along X (total clear width = 4.90, > 2.3x max d20 diameter so sets never wedge side-by-side) */
    readonly shaftHalfW: 2.45;
    /** Interior shaft back wall Z */
    readonly shaftZBack: -5.65;
    /** Interior shaft front wall Z (plane between shaft and catch tray; total clear depth = 4.20) */
    readonly shaftZFront: -1.45;
    /** Outer wall thickness */
    readonly wallThick: 0.36;
    /** Main shaft crown height before battlements */
    readonly towerHeight: 9.2;
    /** Top height of battlements */
    readonly battlementHeight: 9.88;
    /** Tall, wide exit archway opening height (> 1.4x max d20 diameter with steep chute clearance) */
    readonly exitArchHeight: 3.05;
    /** Exit archway half-width (clear exit mouth = 4.56 so a full 7-die set flows out cleanly) */
    readonly exitArchHalfW: 2.28;
    /** Front viewing window bottom Y, top Y, and half-width (panoramic view of all 3 interior baffles) */
    readonly windowBottomY: 3.68;
    readonly windowTopY: 7.92;
    readonly windowHalfW: 1.72;
    /** Expansive catch tray interior half-width along X */
    readonly catchHalfW: 4.9;
    /** Catch tray interior back Z (connects flush to shaft front) */
    readonly catchZBack: -1.45;
    /** Catch tray interior front Z */
    readonly catchZFront: 5.85;
    /** Catch tray front bevel chamfer size */
    readonly catchChamfer: 1.28;
    /** Catch tray inner wall height */
    readonly catchWallH: 1.52;
    /** Drop hopper target center for dice spawning */
    readonly dropCenterX: 0;
    readonly dropCenterZ: -3.55;
    readonly dropStartY: 10.2;
    /**
     * 3 steep (39.2°–40.7°), non-pinching staggered baffles:
     * - Horizontal drop-slot clearance at every baffle lip = 2.40 units (> max d20 diameter 2.12)
     * - Zero horizontal Z-overlap between upper baffles (zero vertical pinch)
     * - Vertical clearance above exit chute >= 2.71 units and exit arch headroom >= 2.93 units
     */
    readonly baffles: readonly TowerBaffleSpec[];
};
/**
 * Generates the complete 3D Gothic Royal Velvet Dice Tower geometry bundle.
 * Note: `feltTexture` and `woodTexture` can be provided from `buildTrayGeometryBundle()`
 * to share exact textures without regenerating canvases, or generated on demand.
 */
export declare function buildTowerGeometryBundle(sharedTextures?: Pick<TrayGeometryBundle, 'feltTexture' | 'woodTexture'>): TrayGeometryBundle;

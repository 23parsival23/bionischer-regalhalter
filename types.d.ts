/**
 * Type contracts for Bionic Shelf Bracket Studio (dev/CI only; never bundled into dist/).
 * Checked via `tsc -p tsconfig.check.json --noEmit` (pinned TypeScript version in CI).
 */

type DesignId =
  | 'bionic'
  | 'bionic_sym'
  | 'topology'
  | 'compact'
  | 'genarch'
  | 'brace'
  | 'truss'
  | 'tough'
  | 'ttruss';

type SlicerProfileId = 'universal' | 'anycubic' | 'prusa' | 'cura' | 'all_profiles';
type ExportOrientation = 'flat' | 'tilted45' | 'upright';
type ScrewHeadType = 'countersink' | 'flat_washer';
type InfillPatternId =
  | 'gyroid'
  | 'cubic'
  | 'adaptive_cubic'
  | 'triangles'
  | 'tri_hexagon'
  | 'grid'
  | 'honeycomb'
  | 'honeycomb3d'
  | 'rectilinear'
  | 'concentric'
  | 'cross'
  | 'lightning';

interface DesignUiKeys {
  wall: string;
  shelf: string;
  holes: string;
  overlay: string;
  tip: string;
}

interface DesignDims {
  H: number;
  B: number;
  BFlange: number;
  TPlate: number;
  offsetZ: number;
}

interface ArchProps {
  areaArchFull: number;
  etaArch: number;
  hLeverMm: number;
  archLenMm: number;
  iMinArchMm4: number;
}

interface WallHole {
  y: number;
  z: number;
  d: number;
  accessD?: number;
}

interface ShelfHole {
  x: number;
  z: number;
  d: number;
  accessD?: number;
}

interface AccessBore {
  axis: 'x' | 'y';
  x?: number;
  y?: number;
  z: number;
  d: number;
}

interface HoleLayout {
  designType: DesignId;
  L: number;
  H: number;
  B: number;
  BFlange: number;
  hwFlange: number;
  TPlate: number;
  loadScale: number;
  wallScrewD: number;
  shelfScrewD: number;
  isFlatWasher: boolean;
  rWallShaft: number;
  rWallHead: number;
  rShelfShaft: number;
  rShelfHead: number;
  rWallOuter: number;
  rShelfOuter: number;
  wallTopY: number;
  shelfStartX: number;
  wallHoles: WallHole[];
  shelfHoles: ShelfHole[];
  accessBores: AccessBore[];
}

interface DesignHoleContext {
  L: number;
  H: number;
  B: number;
  BFlange: number;
  hwFlange: number;
  TPlate: number;
  loadScale: number;
  wallScrewD: number;
  shelfScrewD: number;
  rWallHead: number;
  rShelfHead: number;
  rWallOuter: number;
  rShelfOuter: number;
}

interface DesignSpec {
  id: DesignId;
  letter: string;
  asymmetric: boolean;
  supportFlat: 'none' | 'tree_build_plate';
  stlPrefix: string;
  titlePrefix: string;
  pairTitlePrefix: string;
  objBase: string;
  filePrefix: string;
  uiKeys: DesignUiKeys;
  defaultH(L: number): number;
  computeDims(L: number, B: number, loadScale: number, sizeScale: number): DesignDims;
  computeTopArmM(H: number): number;
  computeArchProps(p: BracketParams, wallThickMm: number, infillFrac: number): ArchProps;
  computeHoleLayout(ctx: DesignHoleContext): {
    wallTopY: number;
    shelfStartX: number;
    wallHoles: WallHole[];
    shelfHoles: ShelfHole[];
    accessBores: AccessBore[];
  };
}

interface SlicerProcessParams {
  wallCount?: number;
  infillPct?: number;
  infillPattern?: InfillPatternId;
  layerHeightMm?: number;
  lineWidthMm?: number;
  topBotLayers?: number;
}

interface ResolvedSlicerExport {
  profile: SlicerProfileId;
  orient: ExportOrientation;
  wallLoops: number;
  infillPct: number;
  infillPattern: InfillPatternId;
  orcaInfillPattern: string;
  prusaInfillPattern: string;
  layerHeight: number;
  lineWidth: number;
  topBotLayers: number;
  enableSupport: boolean;
  supportBuildPlateOnly: boolean;
  fiberAdvice: string;
  materialNote: string;
}

interface BracketParams {
  L: number;
  H: number;
  B: number;
  BFlange: number;
  designType: DesignId;
  sideMode?: 'left' | 'right' | 'pair';
  mirrorZ?: boolean;
  offsetZ?: number;
  TPlate: number;
  sizeScale: number;
  loadScale: number;
  forcePerBracketN?: number;
  momentNm?: number;
  wallScrewD?: number;
  shelfScrewD?: number;
  screwHead?: ScrewHeadType;
  exportOrient?: ExportOrientation;
  slicerProfile?: SlicerProfileId;
  slicerParams?: SlicerProcessParams;
  recWalls?: number;
  recInfill?: number;
}

interface MeshResult {
  verts: Float32Array;
  vnorm: Float32Array;
  tris: Int32Array | Uint32Array;
  nv: number;
  nt: number;
  stepUsed: number;
  volCm3: number;
  areaCm2: number;
}

interface ZipEntry {
  name: string;
  data: string | Uint8Array;
}

interface BionicMeshCoreApi {
  MAX_VOXELS: number;
  DESIGN_IDS: readonly DesignId[];
  DESIGN_SPECS: Record<DesignId, DesignSpec>;
  SLICER_PROFILE_IDS: readonly SlicerProfileId[];
  INFILL_PATTERNS: Record<InfillPatternId, Record<string, number>>;
  normalizeDesignType(raw: string | null | undefined): DesignId;
  resolveSlicerExportParams(p: BracketParams): ResolvedSlicerExport;
  getBracketHoleLayout(p: BracketParams): HoleLayout;
  orientMeshForExport(meshIn: MeshResult, p: BracketParams): MeshResult;
  generateTrue3DMesh(p: BracketParams, rawStep3D: number, rawSmoothIters?: number): MeshResult;
  mirrorMeshZ(mesh: MeshResult, bFlange: number): MeshResult;
  solveBracketFEM(p: BracketParams, meshL: MeshResult, femOpts?: Record<string, unknown>): Record<string, unknown>;
  buildBinaryStlBuffer(meshIn: MeshResult, p: BracketParams): ArrayBuffer;
  build3mfEntries(meshAIn: MeshResult, meshBIn: MeshResult | null, p: BracketParams): ZipEntry[];
  build3mfBuffer(meshIn: MeshResult, p: BracketParams): ArrayBuffer;
  build3mfPairBuffer(meshLIn: MeshResult, meshRIn: MeshResult, p: BracketParams): ArrayBuffer;
  build3mfBufferAsync(meshIn: MeshResult, p: BracketParams): Promise<ArrayBuffer>;
  build3mfPairBufferAsync(meshLIn: MeshResult, meshRIn: MeshResult, p: BracketParams): Promise<ArrayBuffer>;
  buildStlPairZipBuffer(meshL: MeshResult, meshR: MeshResult, p: BracketParams, baseName?: string): ArrayBuffer;
  buildZipStoreBuffer(entries: ZipEntry[]): ArrayBuffer;
  buildZipBufferAsync(entries: ZipEntry[]): Promise<ArrayBuffer>;
}

/**
 * Dungeon Generator for Corridors of Silence
 * Uses a modified Random Walk / Dungeon Growth algorithm
 */

export enum TileType {
  WALL = 0,
  FLOOR = 1,
  STAIRS = 2,
  PICKUP_STAMINA = 3,
  PICKUP_SANITY = 4,
  PLAYER_SPAWN = 5,
  ENEMY_SPAWN = 6
}

export interface DungeonMap {
  width: number;
  height: number;
  tiles: TileType[][];
  stairsPos: { x: number; y: number };
  playerSpawn: { x: number; y: number };
  enemySpawn: { x: number; y: number };
  pickups: { x: number; y: number; type: TileType }[];
}

export function generateDungeon(width: number, height: number, floor: number): DungeonMap {
  const tiles: TileType[][] = Array(height).fill(null).map(() => Array(width).fill(TileType.WALL));
  
  // Starting point
  let startX = Math.floor(width / 2);
  let startY = Math.floor(height / 2);
  tiles[startY][startX] = TileType.FLOOR;

  const playerSpawn = { x: startX, y: startY };

  // Random walk parameters
  let x = startX;
  let y = startY;
  const targetFloorTiles = Math.floor(width * height * 0.25); // 25% floor
  let floorTileCount = 1;

  const walkers = [{ x, y }];
  const maxWalkers = 3;

  while (floorTileCount < targetFloorTiles) {
    for (let i = 0; i < walkers.length; i++) {
      const walker = walkers[i];
      const dir = Math.floor(Math.random() * 4);
      let dx = 0, dy = 0;
      if (dir === 0) dy = -1;
      else if (dir === 1) dy = 1;
      else if (dir === 2) dx = -1;
      else if (dir === 3) dx = 1;

      const nx = walker.x + dx;
      const ny = walker.y + dy;

      // Keep inside bounds (1 tile padding for walls)
      if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1) {
        if (tiles[ny][nx] === TileType.WALL) {
          tiles[ny][nx] = TileType.FLOOR;
          floorTileCount++;
        }
        walker.x = nx;
        walker.y = ny;
      }

      // Occasionally branch
      if (Math.random() < 0.05 && walkers.length < maxWalkers) {
        walkers.push({ x: walker.x, y: walker.y });
      }
    }
  }

  // Find furthest point for stairs
  let maxDist = -1;
  let stairsPos = { x: 0, y: 0 };
  
  // Also keep track of all floor tiles for enemy spawn and pickups
  const allFloorTiles: { x: number; y: number }[] = [];

  for (let ty = 0; ty < height; ty++) {
    for (let tx = 0; tx < width; tx++) {
      if (tiles[ty][tx] === TileType.FLOOR) {
        allFloorTiles.push({ x: tx, y: ty });
        const dist = Math.abs(tx - startX) + Math.abs(ty - startY);
        if (dist > maxDist) {
          maxDist = dist;
          stairsPos = { x: tx, y: ty };
        }
      }
    }
  }

  tiles[stairsPos.y][stairsPos.x] = TileType.STAIRS;

  // Enemy Spawn (at least 15 tiles away from player)
  let enemySpawn = { x: 0, y: 0 };
  for (let i = 0; i < 100; i++) {
    const tile = allFloorTiles[Math.floor(Math.random() * allFloorTiles.length)];
    const dist = Math.abs(tile.x - startX) + Math.abs(tile.y - startY);
    if (dist > 15 && (tile.x !== stairsPos.x || tile.y !== stairsPos.y)) {
      enemySpawn = { x: tile.x, y: tile.y };
      break;
    }
  }

  // Pickups
  const pickups: { x: number; y: number; type: TileType }[] = [];
  const pickupCount = 4 + floor;
  for (let i = 0; i < pickupCount; i++) {
    const tile = allFloorTiles[Math.floor(Math.random() * allFloorTiles.length)];
    if (tile.x === startX && tile.y === startY) continue;
    if (tile.x === stairsPos.x && tile.y === stairsPos.y) continue;
    if (tile.x === enemySpawn.x && tile.y === enemySpawn.y) continue;
    
    const type = Math.random() > 0.5 ? TileType.PICKUP_STAMINA : TileType.PICKUP_SANITY;
    pickups.push({ x: tile.x, y: tile.y, type });
  }

  return {
    width,
    height,
    tiles,
    stairsPos,
    playerSpawn,
    enemySpawn,
    pickups
  };
}

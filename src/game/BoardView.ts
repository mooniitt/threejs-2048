import * as THREE from 'three';
import * as TWEEN from '@tweenjs/tween.js';
import { TileView } from './TileView';
import {
    BOARD_SIZE, TILE_SIZE, TILE_BLOCK,
    BOARD_PADDING, BOARD_THICKNESS, SLOT_DEPTH,
    COLORS, ANIMATION_DURATION
} from './constants';

export class BoardView extends THREE.Group {
    private tiles: (TileView | null)[][];
    private tileGroup: THREE.Group;
    public isAnimating: boolean = false;

    constructor() {
        super();
        this.tiles = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
        this.tileGroup = new THREE.Group();

        this.createBoard();
        this.add(this.tileGroup);
    }

    private createBoard() {
        const totalSize = TILE_SIZE * BOARD_SIZE + BOARD_PADDING * 2;

        // 底盘
        const baseGeo = new THREE.BoxGeometry(totalSize, BOARD_THICKNESS, totalSize);
        const baseMat = new THREE.MeshStandardMaterial({
            color: 0xbbada0,
            roughness: 0.8,
            metalness: 0.0,
        });
        const baseMesh = new THREE.Mesh(baseGeo, baseMat);
        baseMesh.position.y = -BOARD_THICKNESS / 2;
        baseMesh.receiveShadow = true;
        this.add(baseMesh);

        // 空格槽位
        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                const { x, z } = TileView.gridToWorld(row, col);
                const slotGeo = new THREE.BoxGeometry(TILE_BLOCK, SLOT_DEPTH, TILE_BLOCK);
                const slotMat = new THREE.MeshStandardMaterial({
                    color: 0xcdc1b4,
                    roughness: 0.9,
                    metalness: 0.0,
                });
                const slot = new THREE.Mesh(slotGeo, slotMat);
                slot.position.set(x, SLOT_DEPTH / 2 - 0.01, z);
                slot.receiveShadow = true;
                this.add(slot);
            }
        }
    }

    /** 完整同步（无动画，用于初始化/重启） */
    public syncFromMap(map: number[][]) {
        // 清除旧方块
        for (const row of this.tiles) {
            for (const tile of row) {
                tile?.destroy();
            }
        }
        this.tiles = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));

        for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 0; j < BOARD_SIZE; j++) {
                if (map[i][j] !== 0) {
                    const tile = new TileView(map[i][j], i, j);
                    this.tileGroup.add(tile);
                    this.tiles[i][j] = tile;
                }
            }
        }
    }

    /** 差异更新（带动画） */
    public updateBoard(previousMap: number[][], currentMap: number[][]) {
        this.isAnimating = true;

        for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 0; j < BOARD_SIZE; j++) {
                const oldVal = previousMap[i][j];
                const newVal = currentMap[i][j];
                const tile = this.tiles[i][j];

                if (newVal === 0) {
                    // 方块消失
                    if (tile) {
                        tile.destroy();
                        this.tiles[i][j] = null;
                    }
                } else if (tile) {
                    if (tile.value !== newVal) {
                        // 值变了 → 合并动画
                        tile.updateValue(newVal);
                    }
                    // 位置不变（diff 模式下格子位置一一对应）
                } else {
                    // 新出现的方块
                    const newTile = new TileView(newVal, i, j);
                    newTile.animateSpawn();
                    this.tileGroup.add(newTile);
                    this.tiles[i][j] = newTile;
                }
            }
        }

        // 动画完成后解锁
        setTimeout(() => {
            this.isAnimating = false;
        }, ANIMATION_DURATION + 50);
    }

    public reset() {
        for (const row of this.tiles) {
            for (const tile of row) {
                tile?.destroy();
            }
        }
        this.tiles = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    }
}

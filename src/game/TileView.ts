import * as THREE from 'three';
import * as TWEEN from '@tweenjs/tween.js';
import {
    TILE_SIZE, TILE_BLOCK, TILE_HEIGHT,
    COLORS, TEXT_COLORS, DEFAULT_TEXT_COLOR, ANIMATION_DURATION
} from './constants';

export class TileView extends THREE.Group {
    private body: THREE.Mesh;
    private textMesh: THREE.Mesh | null = null;
    public value: number;
    public gridRow: number;
    public gridCol: number;

    constructor(value: number, row: number, col: number) {
        super();
        this.value = value;
        this.gridRow = row;
        this.gridCol = col;

        // 立体方块
        const geometry = new THREE.BoxGeometry(TILE_BLOCK, TILE_BLOCK, TILE_HEIGHT);
        const material = new THREE.MeshStandardMaterial({
            color: COLORS[value] || 0x3c3a32,
            roughness: 0.4,
            metalness: 0.05,
        });

        this.body = new THREE.Mesh(geometry, material);
        this.body.castShadow = true;
        this.body.receiveShadow = true;
        this.add(this.body);

        this.rebuildText();
        this.setGridPosition(row, col, false);
    }

    /** 坐标映射：grid (row, col) → 世界 (x, z)，y = 方块高度 */
    static gridToWorld(row: number, col: number): { x: number; z: number } {
        const offset = 1.5; // (4-1)/2
        return {
            x: (col - offset) * TILE_SIZE,
            z: (row - offset) * TILE_SIZE,
        };
    }

    public setGridPosition(row: number, col: number, animate: boolean = true) {
        this.gridRow = row;
        this.gridCol = col;
        const { x, z } = TileView.gridToWorld(row, col);
        const y = TILE_HEIGHT / 2 + 0.01; // 略高于底盘表面

        if (animate) {
            new TWEEN.Tween(this.position)
                .to({ x, y, z }, ANIMATION_DURATION)
                .easing(TWEEN.Easing.Quadratic.Out)
                .start();
        } else {
            this.position.set(x, y, z);
        }
    }

    public updateValue(newValue: number) {
        this.value = newValue;
        const mat = this.body.material as THREE.MeshStandardMaterial;
        mat.color.setHex(COLORS[newValue] || 0x3c3a32);
        this.rebuildText();

        // 弹跳动画
        const origY = this.position.y;
        new TWEEN.Tween(this.position)
            .to({ y: origY + 0.3 }, ANIMATION_DURATION * 0.5)
            .easing(TWEEN.Easing.Quadratic.Out)
            .chain(
                new TWEEN.Tween(this.position)
                    .to({ y: origY }, ANIMATION_DURATION * 0.5)
                    .easing(TWEEN.Easing.Bounce.Out)
            )
            .start();
    }

    private rebuildText() {
        if (this.textMesh) {
            this.remove(this.textMesh);
            this.textMesh = null;
        }
        if (this.value <= 0) return;

        const texture = this.createTexture(this.value.toString());
        const size = TILE_BLOCK * 0.85;
        const geo = new THREE.PlaneGeometry(size, size);
        const mat = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            depthWrite: false,
        });
        this.textMesh = new THREE.Mesh(geo, mat);
        // 贴在方块顶面
        this.textMesh.rotation.x = -Math.PI / 2;
        this.textMesh.position.y = TILE_HEIGHT / 2 + 0.005;
        this.add(this.textMesh);
    }

    private createTexture(text: string): THREE.Texture {
        const canvas = document.createElement('canvas');
        const res = 256;
        canvas.width = res;
        canvas.height = res;
        const ctx = canvas.getContext('2d')!;

        const fillColor = TEXT_COLORS[this.value] || DEFAULT_TEXT_COLOR;
        ctx.fillStyle = fillColor;

        // 根据数字位数调整字号
        const len = text.length;
        const fontSize = len <= 2 ? 120 : len === 3 ? 90 : 70;
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, res / 2, res / 2);

        const texture = new THREE.Texture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    /** 出场动画：从零弹出 */
    public animateSpawn() {
        this.scale.set(0, 0, 0);
        new TWEEN.Tween(this.scale)
            .to({ x: 1.15, y: 1.15, z: 1.15 }, ANIMATION_DURATION * 0.6)
            .easing(TWEEN.Easing.Back.Out)
            .chain(
                new TWEEN.Tween(this.scale)
                    .to({ x: 1, y: 1, z: 1 }, ANIMATION_DURATION * 0.4)
                    .easing(TWEEN.Easing.Quadratic.Out)
            )
            .start();
    }

    public destroy() {
        this.parent?.remove(this);
    }
}

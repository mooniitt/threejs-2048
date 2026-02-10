import * as THREE from 'three';
import * as TWEEN from '@tweenjs/tween.js';
import { BoardView } from './BoardView';
import Core from '../game-core/core';

export class GameScene {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private boardView: BoardView;
    private core: Core;

    // 触摸滑动
    private touchStart: { x: number; y: number } | null = null;

    constructor() {
        // ─── Scene ───
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x2c2c2c);

        // 可选：添加柔和的雾效
        this.scene.fog = new THREE.FogExp2(0x2c2c2c, 0.035);

        // ─── Camera：倾斜俯视 ───
        this.camera = new THREE.PerspectiveCamera(
            45,
            window.innerWidth / window.innerHeight,
            0.1,
            100
        );
        // 俯视角度：从上方斜看下来
        this.camera.position.set(0, 8, 6);
        this.camera.lookAt(0, 0, 0);

        // ─── Renderer ───
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        document.getElementById('app')!.appendChild(this.renderer.domElement);

        // ─── Lighting ───
        this.setupLights();

        // ─── 地面 ───
        this.createGround();

        // ─── Game Core ───
        this.core = new Core(4);
        this.core.init();

        // ─── Board View ───
        this.boardView = new BoardView();
        this.scene.add(this.boardView);
        this.boardView.syncFromMap(this.core.getMap());

        // ─── Event Listeners ───
        window.addEventListener('resize', this.onResize.bind(this));
        document.addEventListener('keydown', this.onKeyDown.bind(this));
        document.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });
        document.addEventListener('touchend', this.onTouchEnd.bind(this), { passive: true });
        document.getElementById('restart-btn')?.addEventListener('click', () => this.restart());

        this.updateScore();
    }

    init() {
        this.animate();
    }

    // ─── Lighting Setup ───

    private setupLights() {
        // 环境光
        const ambient = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambient);

        // 主方向光（带阴影）
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
        dirLight.position.set(5, 12, 8);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.camera.near = 0.5;
        dirLight.shadow.camera.far = 30;
        dirLight.shadow.camera.left = -6;
        dirLight.shadow.camera.right = 6;
        dirLight.shadow.camera.top = 6;
        dirLight.shadow.camera.bottom = -6;
        dirLight.shadow.radius = 4; // 柔和阴影
        this.scene.add(dirLight);

        // 补光
        const fillLight = new THREE.DirectionalLight(0xb4c6e0, 0.3);
        fillLight.position.set(-4, 6, -4);
        this.scene.add(fillLight);

        // 底部暖光反射
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0xbbada0, 0.3);
        this.scene.add(hemiLight);
    }

    // ─── Ground ───

    private createGround() {
        const groundGeo = new THREE.PlaneGeometry(30, 30);
        const groundMat = new THREE.MeshStandardMaterial({
            color: 0x3a3a3a,
            roughness: 1.0,
            metalness: 0.0,
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.2;
        ground.receiveShadow = true;
        this.scene.add(ground);
    }

    // ─── Input Handling ───

    private onKeyDown(event: KeyboardEvent) {
        if (this.boardView.isAnimating) return;

        const dirMap: Record<string, 'left' | 'right' | 'up' | 'down'> = {
            ArrowLeft: 'left',
            ArrowRight: 'right',
            ArrowUp: 'up',
            ArrowDown: 'down',
        };

        const dir = dirMap[event.key];
        if (!dir) return;

        event.preventDefault();
        this.doMove(dir);
    }

    private onTouchStart(e: TouchEvent) {
        const t = e.touches[0];
        this.touchStart = { x: t.clientX, y: t.clientY };
    }

    private onTouchEnd(e: TouchEvent) {
        if (!this.touchStart || this.boardView.isAnimating) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - this.touchStart.x;
        const dy = t.clientY - this.touchStart.y;
        this.touchStart = null;

        const minSwipe = 30;
        if (Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) return;

        let dir: 'left' | 'right' | 'up' | 'down';
        if (Math.abs(dx) > Math.abs(dy)) {
            dir = dx > 0 ? 'right' : 'left';
        } else {
            dir = dy > 0 ? 'down' : 'up';
        }
        this.doMove(dir);
    }

    private doMove(dir: 'left' | 'right' | 'up' | 'down') {
        const prevMap = this.core.getMap();
        const result = this.core.move(dir);

        if (result.moved) {
            const newMap = this.core.getMap();
            this.boardView.updateBoard(prevMap, newMap);
            this.updateScore();
            this.checkGameOver();
        }
    }

    // ─── UI Updates ───

    private updateScore() {
        const el = document.getElementById('score');
        if (el) el.innerText = this.core.score().toString();
    }

    private checkGameOver() {
        if (Core.isOver(this.core.getMap())) {
            document.getElementById('game-over')?.classList.remove('hidden');
        }
    }

    private restart() {
        this.core.restart();
        this.boardView.reset();
        this.boardView.syncFromMap(this.core.getMap());
        document.getElementById('game-over')?.classList.add('hidden');
        this.updateScore();
    }

    // ─── Resize ───

    private onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    // ─── Animation Loop ───

    private animate(time?: number) {
        requestAnimationFrame(this.animate.bind(this));
        if (time !== undefined) TWEEN.update(time);
        this.renderer.render(this.scene, this.camera);
    }
}

import { ILoc, Map } from "./interface";

export interface MoveResult {
  moved: boolean;
  mergeScore: number;
}

class Core {
  private map: Map;
  private size: number;
  private _score: number = 0;

  constructor(size: number = 4) {
    this.size = size;
    this.map = Core.generateMap(size);
  }

  static generateMap(size: number): Map {
    const m: Map = [];
    for (let i = 0; i < size; i++) {
      m[i] = [];
      for (let j = 0; j < size; j++) {
        m[i][j] = 0;
      }
    }
    return m;
  }

  static getRandomInt(max: number): number {
    return Math.floor(Math.random() * max);
  }

  /** 生成 2 (90%) 或 4 (10%) */
  static generate2or4(): number {
    return Math.random() < 0.9 ? 2 : 4;
  }

  /** 在空格处随机放置一个新方块 */
  static appendNum(map: Map): ILoc | null {
    const zeros: ILoc[] = [];
    for (let i = 0; i < map.length; i++) {
      for (let j = 0; j < map[i].length; j++) {
        if (map[i][j] === 0) zeros.push({ i, j });
      }
    }
    if (zeros.length === 0) return null;
    const loc = zeros[Core.getRandomInt(zeros.length)];
    map[loc.i][loc.j] = Core.generate2or4();
    return loc;
  }

  /**
   * 合并一行（向左）：压缩 → 合并 → 再压缩
   * 返回合并产生的分数
   */
  static mergeOneLine(line: number[]): number {
    let score = 0;
    // 1. 去零压缩
    const compact = line.filter((v) => v !== 0);
    // 2. 相邻合并
    const merged: number[] = [];
    let i = 0;
    while (i < compact.length) {
      if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
        const val = compact[i] * 2;
        merged.push(val);
        score += val;
        i += 2;
      } else {
        merged.push(compact[i]);
        i++;
      }
    }
    // 3. 补零
    while (merged.length < line.length) merged.push(0);
    // 写回
    for (let k = 0; k < line.length; k++) line[k] = merged[k];
    return score;
  }

  /** 顺时针旋转矩阵 90° */
  static rotateMap(map: Map): Map {
    const n = map.length;
    const rotated: Map = Core.generateMap(n);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        rotated[j][n - 1 - i] = map[i][j];
      }
    }
    return rotated;
  }

  /** 判断游戏是否结束（无空格且无相邻相同） */
  static isOver(map: Map): boolean {
    const n = map.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (map[i][j] === 0) return false;
        if (j + 1 < n && map[i][j] === map[i][j + 1]) return false;
        if (i + 1 < n && map[i][j] === map[i + 1][j]) return false;
      }
    }
    return true;
  }

  /** 深拷贝地图 */
  static cloneMap(map: Map): Map {
    return map.map((row) => [...row]);
  }

  // ─── 实例方法 ───

  score(): number {
    return this._score;
  }

  getMap(): Map {
    return Core.cloneMap(this.map);
  }

  init(): void {
    Core.appendNum(this.map);
    Core.appendNum(this.map);
  }

  restart(): void {
    this.map = Core.generateMap(this.size);
    this._score = 0;
    this.init();
  }

  /**
   * 统一移动入口
   * direction: 'left' | 'right' | 'up' | 'down'
   */
  move(direction: "left" | "right" | "up" | "down"): MoveResult {
    const rotations: Record<string, number> = {
      left: 0,
      down: 1,
      right: 2,
      up: 3,
    };
    const rot = rotations[direction];
    const reverseRot = (4 - rot) % 4;

    // 旋转到"向左合并"的姿态
    let m = this.map;
    for (let r = 0; r < rot; r++) m = Core.rotateMap(m);

    // 记录合并前的状态
    const before = Core.cloneMap(m);

    // 合并每一行
    let mergeScore = 0;
    for (let i = 0; i < this.size; i++) {
      mergeScore += Core.mergeOneLine(m[i]);
    }

    // 判断是否发生了变化
    let moved = false;
    outer: for (let i = 0; i < this.size; i++) {
      for (let j = 0; j < this.size; j++) {
        if (before[i][j] !== m[i][j]) {
          moved = true;
          break outer;
        }
      }
    }

    // 旋转回来
    for (let r = 0; r < reverseRot; r++) m = Core.rotateMap(m);
    this.map = m;

    if (moved) {
      this._score += mergeScore;
      Core.appendNum(this.map);
    }

    return { moved, mergeScore };
  }
}

export default Core;

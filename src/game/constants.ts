export const BOARD_SIZE = 4;
export const TILE_SIZE = 1.1;       // 方块间距（中心到中心）
export const TILE_BLOCK = 1.0;      // 方块实际大小
export const TILE_HEIGHT = 0.35;    // 方块厚度
export const TILE_RADIUS = 0.08;    // 圆角半径
export const BOARD_PADDING = 0.3;   // 底盘额外边距
export const BOARD_THICKNESS = 0.2; // 底盘厚度
export const SLOT_DEPTH = 0.06;     // 空格槽位深度
export const ANIMATION_DURATION = 150; // ms

export const COLORS: { [key: number]: number } = {
    0: 0xcdc1b4,
    2: 0xeee4da,
    4: 0xede0c8,
    8: 0xf2b179,
    16: 0xf59563,
    32: 0xf67c5f,
    64: 0xf65e3b,
    128: 0xedcf72,
    256: 0xedcc61,
    512: 0xedc850,
    1024: 0xedc53f,
    2048: 0xedc22e,
};

export const TEXT_COLORS: { [key: number]: string } = {
    2: '#776e65',
    4: '#776e65',
};

export const DEFAULT_TEXT_COLOR = '#f9f6f2';

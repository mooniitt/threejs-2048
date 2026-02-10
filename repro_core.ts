import Core from './src/game-core/core';

const core = new Core(4);

// Helper to set map (since it's private, we use the reference)
function setMap(newMap: number[][]) {
    const map = core.getMap();
    for(let i=0; i<4; i++) {
        for(let j=0; j<4; j++) {
            map[i][j] = newMap[i][j];
        }
    }
}

function printMap(label: string) {
    console.log(`--- ${label} ---`);
    const map = core.getMap();
    map.forEach(row => console.log(JSON.stringify(row)));
}

// Test 1: Move Right
console.log('Test 1: Move Right [2, 0, 0, 0] -> [0, 0, 0, 2]');
setMap([
    [2, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
]);
printMap('Before');
core.rightMoving();
printMap('After');

// Test 2: Move Left
console.log('\nTest 2: Move Left [0, 0, 0, 2] -> [2, 0, 0, 0] (plus random spawn)');
core.leftMoving();
printMap('After');

// Test 3: Top Move
console.log('\nTest 3: Move Top. 2 at (1,0) -> (0,0)');
setMap([
    [0, 0, 0, 0],
    [2, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
]);
printMap('Before');
core.topMoving();
printMap('After');

// Test 4: Merge
console.log('\nTest 4: Merge [2, 2, 0, 0] -> [4, 0, 0, 0]');
setMap([
    [2, 2, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
]);
printMap('Before');
core.leftMoving();
printMap('After');

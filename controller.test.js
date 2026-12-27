const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function fixture() {
    const buttons = Array.from({length: 17}, () => ({pressed: false, value: 0}));
    const gamepad = {index: 0, buttons};
    const clicked = [];
    const move = {
        disabled: false,
        classList: {contains: () => false},
        getClientRects: () => [1],
        getAttribute: () => null,
        closest: () => null,
        click: () => clicked.push('move 1'),
    };
    let nextFrame;
    const document = {
        hidden: false,
        hasFocus: () => true,
        querySelectorAll: selector => selector.includes('chooseMove') && selector.includes('value="1"') ? [move] : [],
    };
    const context = vm.createContext({
        document,
        navigator: {getGamepads: () => [gamepad]},
        requestAnimationFrame: callback => { nextFrame = callback; },
        chrome: {runtime: {onMessage: {addListener: () => {}}}},
    });
    const script = fs.readFileSync(path.join(__dirname, 'content_script.js'), 'utf8');
    vm.runInContext(script, context);
    return {buttons, clicked, move, document, frame: () => nextFrame()};
}

test('a held button clicks once and fires again after release', () => {
    const f = fixture();
    f.buttons[1].pressed = true;
    f.frame();
    f.frame();
    assert.deepEqual(f.clicked, ['move 1']);
    f.buttons[1].pressed = false;
    f.frame();
    f.buttons[1].pressed = true;
    f.frame();
    assert.deepEqual(f.clicked, ['move 1', 'move 1']);
});

test('hidden tabs and disabled controls do not click', () => {
    const f = fixture();
    f.buttons[1].pressed = true;
    f.document.hidden = true;
    f.frame();
    assert.equal(f.clicked.length, 0);
    f.document.hidden = false;
    f.move.disabled = true;
    f.frame();
    assert.equal(f.clicked.length, 0);
});

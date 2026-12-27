(() => {
    if (globalThis.__showdownControllerLoaded) return;
    globalThis.__showdownControllerLoaded = true;

    // Face buttons retain the original extension's Nintendo Switch layout.
    const actions = new Map([
        [1, 'button[name="chooseMove"][value="1"]'], // A
        [0, 'button[name="chooseMove"][value="2"]'], // B
        [3, 'button[name="chooseMove"][value="3"]'], // X
        [2, 'button[name="chooseMove"][value="4"]'], // Y
        [4, 'button[data-tooltip="switchpokemon|0"]'], // L
        [5, 'button[data-tooltip="switchpokemon|1"]'], // R
        [6, 'button[data-tooltip="switchpokemon|2"]'], // ZL
        [7, 'button[data-tooltip="switchpokemon|3"]'], // ZR
        [8, 'button[data-tooltip="switchpokemon|4"]'], // -
        [9, 'button[data-tooltip="switchpokemon|5"]'], // +
        [16, 'label.megaevo, label.terastallize, label.dynamax, label.zmove'], // Home
    ]);

    let previousButtons = [];
    let previousGamepadIndex = null;

    function visibleEnabled(selector) {
        return [...document.querySelectorAll(selector)].find(element =>
            element.getClientRects().length > 0 &&
            !element.disabled &&
            element.getAttribute('aria-disabled') !== 'true' &&
            !element.classList.contains('disabled') &&
            !element.closest('fieldset[disabled]')
        );
    }

    function press(selector) {
        // Showdown may keep hidden controls for another battle in the DOM.
        const control = visibleEnabled(`.battle-controls ${selector}`) || visibleEnabled(selector);
        if (control) control.click();
    }

    function selectedGamepad() {
        return [...(navigator.getGamepads?.() || [])].find(Boolean) || null;
    }

    function poll() {
        const gamepad = selectedGamepad();
        if (!gamepad || document.hidden || !document.hasFocus()) {
            previousButtons = [];
            previousGamepadIndex = null;
            requestAnimationFrame(poll);
            return;
        }

        if (gamepad.index !== previousGamepadIndex) {
            previousButtons = [];
            previousGamepadIndex = gamepad.index;
        }

        gamepad.buttons.forEach((button, index) => {
            const pressed = button.pressed || button.value > 0.5;
            if (pressed && !previousButtons[index] && actions.has(index)) {
                press(actions.get(index));
            }
            previousButtons[index] = pressed;
        });
        requestAnimationFrame(poll);
    }

    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
        if (message?.type === 'controller-status') {
            sendResponse({connected: !!selectedGamepad(), battle: !!visibleEnabled('.battle-controls')});
        }
    });

    requestAnimationFrame(poll);
})();

const siteText = document.getElementById('siteText');
const statusText = document.getElementById('statusText');
const enableButton = document.getElementById('enableButton');
let currentTab;
let sitePattern;
let scriptId;

async function updateStatus() {
    if (!currentTab?.id) return;
    try {
        const result = await chrome.tabs.sendMessage(currentTab.id, {type: 'controller-status'});
        statusText.textContent = result.connected
            ? (result.battle ? 'Controller connected. Battle controls ready.' : 'Controller connected. Open a battle to use it.')
            : 'Waiting for a controller. Press any controller button.';
    } catch {
        statusText.textContent = 'Controller support is not active on this tab yet.';
    }
}

async function setup() {
    [currentTab] = await chrome.tabs.query({active: true, currentWindow: true});
    let url;
    try { url = new URL(currentTab.url); } catch { /* Chrome internal page */ }
    if (!url || !['http:', 'https:'].includes(url.protocol)) {
        siteText.textContent = 'Open your Showdown site in this tab first.';
        statusText.textContent = '';
        return;
    }

    sitePattern = `${url.protocol}//${url.hostname}/*`;
    scriptId = 'showdown-' + [...new TextEncoder().encode(`${url.protocol}//${url.hostname}`)]
        .map(byte => byte.toString(16).padStart(2, '0')).join('');
    siteText.textContent = url.host;
    const automatic = [
        'https://play.pokemonshowdown.com',
        'https://battle-njtek-net.psim.us',
    ].includes(url.origin);
    const registered = await chrome.scripting.getRegisteredContentScripts({ids: [scriptId]});
    const enabled = automatic || registered.length > 0;
    enableButton.hidden = enabled;
    await updateStatus();
    setInterval(updateStatus, 1000);
}

enableButton.addEventListener('click', async () => {
    if (!sitePattern || !currentTab?.id) return;
    enableButton.disabled = true;
    try {
        const granted = await chrome.permissions.request({origins: [sitePattern]});
        if (!granted) {
            statusText.textContent = 'Site access was not granted.';
            return;
        }
        const existing = await chrome.scripting.getRegisteredContentScripts({ids: [scriptId]});
        if (existing.length) await chrome.scripting.unregisterContentScripts({ids: [scriptId]});
        await chrome.scripting.registerContentScripts([{
            id: scriptId,
            matches: [sitePattern],
            js: ['content_script.js'],
            runAt: 'document_idle',
            persistAcrossSessions: true,
        }]);
        await chrome.scripting.executeScript({target: {tabId: currentTab.id}, files: ['content_script.js']});
        enableButton.hidden = true;
        await updateStatus();
    } catch (error) {
        statusText.textContent = `Could not enable this site: ${error.message}`;
    } finally {
        enableButton.disabled = false;
    }
});

setup();

function createContextMenu() {
    browser.contextMenus.create(
        {
            id: 'export-tabs-context',
            title: 'Export All Tab URLs',
            contexts: ['page', 'tab'],
        },
        () => {
            if (browser.runtime.lastError) {
                // Menu already exists, ignore
            }
        }
    );
}

browser.runtime.onInstalled.addListener(() => {
    createContextMenu();
});

browser.runtime.onStartup.addListener(() => {
    createContextMenu();
});

createContextMenu();

browser.action.onClicked.addListener(() => {
    exportTabsToFile();
});

browser.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'export-tabs-context') {
        exportTabsToFile();
    }
});

async function exportTabsToFile() {
    try {
        const currentWindow = await browser.windows.getCurrent();
        const tabs = await browser.tabs.query({ windowId: currentWindow.id });

        const urls = tabs
            .filter(
                (tab) =>
                    tab.url &&
                    !tab.url.startsWith('about:') &&
                    !tab.url.startsWith('moz-extension:')
            )
            .map((tab) => tab.url);

        if (urls.length === 0) {
            return;
        }

        const textContent = urls.join('\n');
        const blob = new Blob([textContent], { type: 'text/plain' });
        const blobUrl = URL.createObjectURL(blob);

        const timestamp = new Date()
            .toISOString()
            .replace(/[:.]/g, '-')
            .slice(0, -5);
        const defaultFilename = `tab-urls-${timestamp}.txt`;

        const downloadId = await browser.downloads.download({
            url: blobUrl,
            filename: defaultFilename,
            saveAs: true,
        });

        browser.downloads.onChanged.addListener(function listener(delta) {
            if (
                delta.id === downloadId &&
                delta.state &&
                delta.state.current === 'complete'
            ) {
                URL.revokeObjectURL(blobUrl);
                browser.downloads.onChanged.removeListener(listener);
            } else if (delta.id === downloadId && delta.error) {
                URL.revokeObjectURL(blobUrl);
                browser.downloads.onChanged.removeListener(listener);
            }
        });
    } catch (error) {
        console.error('Error exporting tabs:', error);
    }
}

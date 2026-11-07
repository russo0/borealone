(() => {
    let status = 'loading';
    let blockedDates = new Set();
    let pending;
    const announce = () => document.dispatchEvent(new CustomEvent('boreal:tour-availability'));

    window.borealTourAvailability = {
        get status() { return status; },
        isBlocked(date) { return blockedDates.has(date); },
        load() {
            if (pending) return pending;
            status = 'loading';
            announce();
            pending = (async () => {
                try {
                    const response = await fetch('/api/tour-availability', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
                    const result = await response.json();
                    if (!response.ok || result.ok !== true || !Array.isArray(result.blockedDates) ||
                        result.blockedDates.some(date => typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date))) {
                        throw new Error('Availability unavailable');
                    }
                    blockedDates = new Set(result.blockedDates);
                    status = 'ready';
                } catch (error) {
                    status = 'error';
                    throw error;
                } finally {
                    pending = undefined;
                    announce();
                }
            })();
            return pending;
        }
    };
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) window.borealTourAvailability.load().catch(() => {});
    });
})();
